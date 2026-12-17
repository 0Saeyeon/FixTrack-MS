
import { NavLink } from "react-router-dom";
import "./SidebarTechnicien.css";

function SidebarTechnicien() {
  const liens = [
    { titre: "Tableau de bord", chemin: "/technicien", exact: true },
    { titre: "Mes interventions", chemin: "/technicien/interventions" },
    { titre: "Mon calendrier", chemin: "/technicien/calendrier" },
    { titre: "Mes rapports", chemin: "/technicien/rapports" },
    { titre: "Mon profil", chemin: "/technicien/profil" }
  ];

  return (
    <aside className="technicien-sidebar">
      <div className="sidebar-brand">
        <img
          src="/logo-fixtrack.png"
          alt="Logo FixTrack M&S"
        />
        <span>
          FixTrack <strong>M&S</strong>
        </span>
      </div>

      <div className="sidebar-label">
        ESPACE TECHNICIEN
      </div>

      <nav aria-label="Navigation technicien">
        {liens.map((lien) => (
          <NavLink
            key={lien.chemin}
            to={lien.chemin}
            end={lien.exact || false}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            {lien.titre}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default SidebarTechnicien;
