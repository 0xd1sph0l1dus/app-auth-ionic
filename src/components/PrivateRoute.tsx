import { Route, Redirect, RouteProps } from "react-router-dom";
import { IonSpinner } from "@ionic/react";
import { useAuth } from "../contexts/AuthContext";

// children typé explicitement ReactNode : sinon il hérite de l'union RouteProps.children
// (qui inclut une fonction) -> erreur tsc TS2322 au build de prod.
interface PrivateRouteProps extends Omit<RouteProps, "children"> {
  children: React.ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, ...rest }) => {
  const { isAuthenticated, ready } = useAuth();
  if (!ready) return <IonSpinner name="crescent" />;
  return (
    <Route
      {...rest}
      render={({ location }) =>
        isAuthenticated ? (
          <>{children}</>
        ) : (
          <Redirect to={{ pathname: "/login", state: { from: location } }} />
        )
      }
    />
  );
};

export default PrivateRoute;