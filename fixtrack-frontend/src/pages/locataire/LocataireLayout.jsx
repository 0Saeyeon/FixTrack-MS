
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./LocataireLayout.css";

export default function LocataireLayout() {
  const { utilisateur, seDeconnecter } = useAuth();
  const navigate = useNavigate();

  function deconnexion() {
    seDeconnecter();
    navigate("/connexion", { replace: true });
  }

  return (
    <div className="locataire-layout">
      <header className="locataire-navigation">
        <NavLink
          to="/locataire"
          end
          className="locataire-logo"
        >
          <img
            src="/logo-fixtrack.png"
            alt="FixTrack M&S"
          />
          <span>
            FixTrack <strong>M&S</strong>
          </span>
        </NavLink>

        <nav
          className="locataire-menu"
          aria-label="Navigation Locataire"
        >
          <NavLink
            to="/locataire"
            end
            className={({ isActive }) =>
              isActive ? "locataire-nav-active" : ""
            }
          >
            Tableau de bord
          </NavLink>

          <NavLink
            to="/locataire/mes-demandes"
            className={({ isActive }) =>
              isActive ? "locataire-nav-active" : ""
            }
          >
            Mes demandes
          </NavLink>

          <NavLink
            to="/locataire/nouvelle-demande"
            className={({ isActive }) =>
              isActive ? "locataire-nav-active" : ""
            }
          >
            Nouvelle demande
          </NavLink>
        </nav>

        <div className="locataire-compte">
          <span>
            {utilisateur?.prenom || "Locataire"}
          </span>

          <button
            type="button"
            onClick={deconnexion}
          >
            Déconnexion
          </button>
        </div>
      </header>

      <div className="locataire-contenu">
        <Outlet />
      </div>
    </div>
  );
}
