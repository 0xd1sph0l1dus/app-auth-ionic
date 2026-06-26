import { SecureStorage } from "@aparajita/capacitor-secure-storage";

const BASE = "http://localhost:3001";   // ⚠️ sur device : IP de la machine
const ACCESS = "accessToken";
const REFRESH = "refreshToken";

/* --- Stockage sécurisé (Keychain iOS / Keystore Android) --- */
async function setTokens(access: string, refresh: string) {
  await SecureStorage.set(ACCESS, access);
  await SecureStorage.set(REFRESH, refresh);
}
async function clearTokens() {
  await SecureStorage.remove(ACCESS);
  await SecureStorage.remove(REFRESH);
}
export async function getAccessToken(): Promise<string | null> {
  return (await SecureStorage.get(ACCESS)) as string | null;
}
async function getRefreshToken(): Promise<string | null> {
  return (await SecureStorage.get(REFRESH)) as string | null;
}

/* --- Login / logout / refresh --- */
export async function login(email: string, password: string): Promise<void> {
  const res = await fetch(`${BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error("Identifiants invalides");
  const { accessToken, refreshToken } = await res.json();
  await setTokens(accessToken, refreshToken);
}
export async function logout(): Promise<void> {
  await clearTokens();
}
export async function isAuthenticated(): Promise<boolean> {
  return (await getAccessToken()) !== null;
}

// évite les refresh concurrents : une seule promesse partagée
let refreshing: Promise<string> | null = null;
async function refreshAccessToken(): Promise<string> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const refreshToken = await getRefreshToken();
    const res = await fetch(`${BASE}/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) { await clearTokens(); throw new Error("Session expirée"); }
    const { accessToken } = await res.json();
    await SecureStorage.set(ACCESS, accessToken);
    return accessToken as string;
  })();
  try { return await refreshing; } finally { refreshing = null; }
}

/* --- Requête authentifiée avec refresh transparent au 401 --- */
export async function authFetch(url: string, opts: RequestInit = {}): Promise<Response> {
  const withAuth = (token: string | null): RequestInit => ({
    ...opts,
    headers: { ...opts.headers, Authorization: `Bearer ${token}` },
  });
  let token = await getAccessToken();
  let res = await fetch(url, withAuth(token));
  if (res.status === 401) {
    token = await refreshAccessToken();   // tente un refresh…
    res = await fetch(url, withAuth(token)); // …puis rejoue
  }
  return res;
}

export async function getProfile(): Promise<{ user: string }> {
  const res = await authFetch(`${BASE}/me`);   // authFetch gère le 401 → refresh → rejeu
  if (!res.ok) throw new Error("Session expirée");
  return res.json();
}