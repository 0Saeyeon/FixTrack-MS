
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const routesParRole = {
  Administrateur: "/administrateur",
  Gestionnaire: "/gestionnaire",
  Technicien: "/technicien",
  Locataire: "/locataire"
};

function ProtectedRoute({ rolesAutorises = [] }) {
  const {
    utilisateur,
    token,
    expirationUtc
  } = useAuth();

  const sessionValide =
    Boolean(utilisateur && token && expirationUtc) &&
    new Date(expirationUtc).getTime() > Date.now();

  if (!sessionValide) {
    return <Navigate to="/connexion" replace />;
  }

  if (!rolesAutorises.includes(utilisateur.role)) {
    const destination = routesParRole[utilisateur.role];

    return (
      <Navigate
        to={destination || "/connexion"}
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
