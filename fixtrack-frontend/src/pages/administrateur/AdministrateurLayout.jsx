
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./EspaceAdministrateur.css";

const liens = [
  { chemin: "/administrateur", titre: "Tableau de bord", exact: true },
  { chemin: "/administrateur/utilisateurs", titre: "Utilisateurs" },
  { chemin: "/administrateur/creation-comptes", titre: "Créer un compte" },
  { chemin: "/administrateur/parametres", titre: "Paramètres" }
];

export default function AdministrateurLayout() {
  const { utilisateur, seDeconnecter } = useAuth();
  const navigate = useNavigate();

  function deconnexion() {
    seDeconnecter();
    navigate("/connexion", { replace: true });
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <NavLink to="/administrateur" className="admin-marque">
          <span className="admin-monogramme">F</span>
          <span>
            <strong>FIXTRACK</strong>
            <small>M&S · ADMINISTRATION</small>
          </span>
        </NavLink>

        <div className="admin-sidebar-label">ESPACE ADMINISTRATEUR</div>

        <nav className="admin-navigation" aria-label="Administration">
          {liens.map(lien => (
            <NavLink
              key={lien.chemin}
              to={lien.chemin}
              end={lien.exact}
              className={({ isActive }) =>
                `admin-nav-lien ${isActive ? "actif" : ""}`
              }
            >
              {lien.titre}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-bas">
          <div className="admin-profil">
            <span className="admin-avatar">A</span>
            <span>
              <strong>
                {utilisateur?.prenom || "Administrateur"}
              </strong>
              <small>Administrateur</small>
            </span>
          </div>

          <button
            type="button"
            className="admin-deconnexion"
            onClick={deconnexion}
          >
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="admin-zone-principale">
        <header className="admin-entete-global">
          <span>FIXTRACK M&S / ADMINISTRATION</span>
          <span className="admin-entete-role">Accès administrateur</span>
        </header>

        <div className="admin-contenu">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
