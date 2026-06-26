import { createServer } from 'node:http';

const TTL = 5000; // accessToken valable 5 s (pour voir le refresh)
const newAccess = () => `access-${Date.now() + TTL}`;

const send = (res, code, body) => {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  });
  res.end(JSON.stringify(body));
};

const readBody = (req) => new Promise((r) => {
  let d = ''; req.on('data', (c) => (d += c)); req.on('end', () => r(d ? JSON.parse(d) : {}));
});

createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 200, {});
  const body = await readBody(req);

  if (req.url === '/login' && req.method === 'POST') {
    if (body.email && body.password) {
      console.log('POST /login → 200 (tokens émis, TTL 5s)');
      return send(res, 200, { accessToken: newAccess(), refreshToken: 'refresh-123' });
    }
    return send(res, 401, { error: 'invalid' });
  }
  if (req.url === '/refresh' && req.method === 'POST') {
    if (body.refreshToken === 'refresh-123') {
      console.log('POST /refresh → 200 (nouveau accessToken)');
      return send(res, 200, { accessToken: newAccess() });
    }
    return send(res, 401, { error: 'expired' });
  }
  if (req.url === '/me' && req.method === 'GET') {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const expiry = Number(token.split('-')[1]);
    if (!token || Number.isNaN(expiry) || Date.now() > expiry) {
      console.log('GET /me → 401 (token expiré)');
      return send(res, 401, { error: 'token expired' });
    }
    console.log('GET /me → 200');
    return send(res, 200, { user: 'demo@example.com' });
  }
  send(res, 404, { error: 'not found' });
}).listen(3001, () => console.log('JWT stub → http://localhost:3001'));