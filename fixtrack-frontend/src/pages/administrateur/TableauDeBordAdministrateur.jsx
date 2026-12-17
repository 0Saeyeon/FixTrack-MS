
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { chargerUtilisateursAdmin } from "../../services/administrateurService";
import "./EspaceAdministrateur.css";

const nomsRoles = [
  "Administrateur",
  "Gestionnaire",
  "Technicien",
  "Locataire"
];

export default function TableauDeBordAdministrateur() {
  const { token } = useAuth();

  const [utilisateurs, setUtilisateurs] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [actualisation, setActualisation] = useState(0);

  useEffect(() => {
    let actif = true;

    async function charger() {
      setChargement(true);
      setErreur("");

      try {
        const resultat = await chargerUtilisateursAdmin(token);
        if (actif) setUtilisateurs(resultat);
      } catch (error) {
        if (actif) setErreur(error.message);
      } finally {
        if (actif) setChargement(false);
      }
    }

    if (token) charger();
    else {
      setErreur("Session absente.");
      setChargement(false);
    }

    return () => {
      actif = false;
    };
  }, [token, actualisation]);

  const statistiques = useMemo(() => {
    return nomsRoles.map(role => ({
      role,
      total: utilisateurs.filter(u => u.role === role).length
    }));
  }, [utilisateurs]);

  const utilisateursRecents = [...utilisateurs]
    .sort((a, b) => b.idUtilisateur - a.idUtilisateur)
    .slice(0, 5);

  return (
    <main className="admin-page">
      <div className="admin-titre-ligne">
        <div>
          <span className="admin-surtitre">VUE D'ENSEMBLE</span>
          <h1>Tableau de bord</h1>
          <p>Gestion centrale des comptes FixTrack M&S.</p>
        </div>

        <button
          className="admin-bouton-secondaire"
          onClick={() => setActualisation(n => n + 1)}
          disabled={chargement}
        >
          Actualiser
        </button>
      </div>

      {erreur && <p className="admin-erreur" role="alert">{erreur}</p>}

      {chargement ? (
        <p>Chargement des statistiques...</p>
      ) : !erreur && (
        <>
          <div className="admin-statistiques">
            <div className="admin-stat-card admin-stat-principale">
              <span>UTILISATEURS AU TOTAL</span>
              <strong>{utilisateurs.length}</strong>
              <small>Comptes enregistrés</small>
            </div>

            {statistiques.map(stat => (
              <div className="admin-stat-card" key={stat.role}>
                <span>{stat.role.toUpperCase()}S</span>
                <strong>{stat.total}</strong>
                <small>Comptes {stat.role.toLowerCase()}</small>
              </div>
            ))}
          </div>

          <div className="admin-deux-colonnes">
            <section className="admin-carte">
              <div className="admin-carte-entete">
                <h2>Derniers comptes enregistrés</h2>
                <Link to="/administrateur/utilisateurs">
                  Voir tous
                </Link>
              </div>

              {utilisateursRecents.length === 0 ? (
                <p>Aucun utilisateur.</p>
              ) : (
                <div className="admin-table-scroll">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Utilisateur</th>
                        <th>Rôle</th>
                      </tr>
                    </thead>
                    <tbody>
                      {utilisateursRecents.map(u => (
                        <tr key={u.idUtilisateur}>
                          <td>
                            <strong>{u.prenom} {u.nom}</strong>
                            <small>{u.courriel}</small>
                          </td>
                          <td>
                            <span className="admin-badge">{u.role}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="admin-carte">
              <h2>Actions rapides</h2>
              <p>Accédez aux principales opérations.</p>

              <div className="admin-actions-rapides">
                <Link to="/administrateur/creation-comptes">
                  Créer un gestionnaire ou un technicien
                </Link>
                <Link to="/administrateur/utilisateurs">
                  Consulter les utilisateurs
                </Link>
                <Link to="/administrateur/parametres">
                  Consulter les rôles et catégories
                </Link>
              </div>
            </section>
          </div>
        </>
      )}
    </main>
  );
}
