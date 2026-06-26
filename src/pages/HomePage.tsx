import { useState } from "react";
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonText,
} from "@ionic/react";
import { useAuth } from "../contexts/AuthContext";
import { getProfile } from "../services/auth";

const HomePage: React.FC = () => {
  const { logout } = useAuth();
  const [profile, setProfile] = useState<string>();
  const [error, setError] = useState<string>();

  const load = async () => {
    setError(undefined);
    try { setProfile((await getProfile()).user); }
    catch (e) { setError((e as Error).message); }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Accueil</IonTitle>
          <IonButtons slot="end"><IonButton onClick={() => logout()}>Déconnexion</IonButton></IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonText><p>Vous êtes connecté. Cette page est protégée par le guard.</p></IonText>
        <IonButton expand="block" onClick={load}>Charger mon profil</IonButton>
        {profile && <IonText color="success"><p>Profil : {profile}</p></IonText>}
        {error && <IonText color="danger"><p>{error}</p></IonText>}
      </IonContent>
    </IonPage>
  );
};
export default HomePage;
