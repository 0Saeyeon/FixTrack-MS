
import { NavLink } from "react-router-dom";

const liens = [
  { nom: "Tableau de bord", chemin: "/gestionnaire", fin: true },
  { nom: "Immeubles", chemin: "/gestionnaire/immeubles" },
  { nom: "Logements", chemin: "/gestionnaire/logements" },
  { nom: "Demandes de maintenance", chemin: "/gestionnaire/demandes" },
  { nom: "Interventions", chemin: "/gestionnaire/interventions" },
  { nom: "Rapports", chemin: "/gestionnaire/rapports" }
];

export default function SidebarGestionnaire() {
  return (
    <aside className="gestionnaire-sidebar">
      <div className="gestionnaire-logo">
        <span>FIXTRACK</span>
        <small>MAINTENANCE & SERVICES</small>
      </div>

      <div className="gestionnaire-menu-titre">
        ESPACE GESTIONNAIRE
      </div>

      <nav aria-label="Navigation Gestionnaire">
        {liens.map((lien) => (
          <NavLink
            key={lien.chemin}
            to={lien.chemin}
            end={lien.fin || false}
            className={({ isActive }) =>
              `gestionnaire-lien ${isActive ? "actif" : ""}`
            }
          >
            {lien.nom}
          </NavLink>
        ))}
      </nav>

      <div className="gestionnaire-sidebar-bas">
        FixTrack M&S
        <small>Gestion immobilière</small>
      </div>
    </aside>
  );
}
