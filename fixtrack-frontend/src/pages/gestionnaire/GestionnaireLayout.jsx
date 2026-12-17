
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import SidebarGestionnaire from "../../components/gestionnaire/SidebarGestionnaire";
import "./Gestionnaire.css";

export default function GestionnaireLayout() {
  const { utilisateur, seDeconnecter } = useAuth();
  const navigate = useNavigate();

  function quitter() {
    seDeconnecter();
    navigate("/connexion", { replace: true });
  }

  return (
    <div className="gestionnaire-layout">
      <SidebarGestionnaire />

      <main className="gestionnaire-contenu">
        <header className="gestionnaire-entete">
          <div>
            <span className="gestionnaire-sur-titre">
              FIXTRACK M&S
            </span>
            <h1>Espace Gestionnaire</h1>
          </div>

          <div className="gestionnaire-compte">
            <span>
              {utilisateur?.prenom} {utilisateur?.nom}
            </span>
            <button type="button" onClick={quitter}>
              Déconnexion
            </button>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}
