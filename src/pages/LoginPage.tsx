import { useState } from "react";
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
  IonInput, IonButton, IonText,
} from "@ionic/react";
import { useHistory, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const history = useHistory();
  const location = useLocation<{ from?: { pathname: string } }>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();

  const submit = async () => {
    setError(undefined);
    try {
      await login(email, password);
      history.replace(location.state?.from?.pathname ?? "/home");
    } catch (e) { setError((e as Error).message); }
  };

  return (
    <IonPage>
      <IonHeader><IonToolbar><IonTitle>Connexion</IonTitle></IonToolbar></IonHeader>
      <IonContent className="ion-padding">
        <IonList>
          <IonItem>
            <IonInput type="email" label="Email" labelPlacement="floating"
              value={email} onIonInput={(e) => setEmail(e.detail.value!)} />
          </IonItem>
          <IonItem>
            <IonInput type="password" label="Mot de passe" labelPlacement="floating"
              value={password} onIonInput={(e) => setPassword(e.detail.value!)} />
          </IonItem>
        </IonList>
        {error && <IonText color="danger"><p>{error}</p></IonText>}
        <IonButton expand="block" className="ion-margin-top"
          disabled={!email || !password} onClick={submit}>Se connecter</IonButton>
      </IonContent>
    </IonPage>
  );
};
export default LoginPage;
