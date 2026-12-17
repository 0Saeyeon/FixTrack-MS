
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";

import {
  chargerUtilisateursAdmin,
  consulterUtilisateurAdmin
} from "../../services/administrateurService";

import "./EspaceAdministrateur.css";

export default function UtilisateursAdministrateur() {
  const { token } = useAuth();

  const [utilisateurs, setUtilisateurs] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [filtreRole, setFiltreRole] = useState("Tous");

  const [selection, setSelection] = useState(null);
  const [chargementDetails, setChargementDetails] = useState(false);
  const [erreurDetails, setErreurDetails] = useState("");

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

  const resultats = useMemo(() => {
    const texte = recherche.trim().toLowerCase();

    return utilisateurs.filter(u => {
      const correspondRole =
        filtreRole === "Tous" || u.role === filtreRole;

      const correspondRecherche = [
        u.idUtilisateur,
        u.nom,
        u.prenom,
        u.courriel,
        u.role
      ].some(valeur =>
        String(valeur ?? "").toLowerCase().includes(texte)
      );

      return correspondRole && correspondRecherche;
    });
  }, [utilisateurs, recherche, filtreRole]);

  async function voirDetails(id) {
    setSelection(null);
    setErreurDetails("");
    setChargementDetails(true);

    try {
      const resultat = await consulterUtilisateurAdmin(id, token);
      setSelection(resultat);
    } catch (error) {
      setErreurDetails(error.message);
    } finally {
      setChargementDetails(false);
    }
  }

  return (
    <main className="admin-page">
      <div className="admin-titre-ligne">
        <div>
          <span className="admin-surtitre">GESTION DES COMPTES</span>
          <h1>Utilisateurs</h1>
          <p>Recherchez et consultez les comptes enregistrés.</p>
        </div>

        <button
          className="admin-bouton-secondaire"
          onClick={() => setActualisation(n => n + 1)}
          disabled={chargement}
        >
          Actualiser
        </button>
      </div>

      <section className="admin-carte">
        <div className="admin-filtres">
          <label>
            Rechercher
            <input
              type="search"
              placeholder="Nom, courriel, identifiant..."
              value={recherche}
              onChange={e => setRecherche(e.target.value)}
            />
          </label>

          <label>
            Rôle
            <select
              value={filtreRole}
              onChange={e => setFiltreRole(e.target.value)}
            >
              <option value="Tous">Tous les rôles</option>
              <option value="Administrateur">Administrateur</option>
              <option value="Gestionnaire">Gestionnaire</option>
              <option value="Technicien">Technicien</option>
              <option value="Locataire">Locataire</option>
            </select>
          </label>
        </div>

        {erreur && <p className="admin-erreur" role="alert">{erreur}</p>}

        {chargement ? (
          <p>Chargement des utilisateurs...</p>
        ) : !erreur && (
          <>
            <p className="admin-compteur">
              {resultats.length} utilisateur(s) trouvé(s)
            </p>

            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nom complet</th>
                    <th>Courriel</th>
                    <th>Rôle</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {resultats.map(u => (
                    <tr key={u.idUtilisateur}>
                      <td>#{u.idUtilisateur}</td>
                      <td>{u.prenom} {u.nom}</td>
                      <td>{u.courriel}</td>
                      <td>
                        <span className="admin-badge">
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <button
                          className="admin-lien"
                          onClick={() => voirDetails(u.idUtilisateur)}
                        >
                          Voir détails
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {resultats.length === 0 && (
              <p>Aucun utilisateur ne correspond à votre recherche.</p>
            )}
          </>
        )}
      </section>

      {chargementDetails && (
        <p>Chargement des détails...</p>
      )}

      {erreurDetails && (
        <p className="admin-erreur" role="alert">{erreurDetails}</p>
      )}

      {selection && (
        <section className="admin-carte admin-details">
          <div className="admin-carte-entete">
            <h2>Fiche utilisateur #{selection.idUtilisateur}</h2>

            <button
              className="admin-bouton-secondaire"
              onClick={() => setSelection(null)}
            >
              Fermer
            </button>
          </div>

          <dl className="admin-fiche">
            <div>
              <dt>Nom</dt>
              <dd>{selection.nom}</dd>
            </div>
            <div>
              <dt>Prénom</dt>
              <dd>{selection.prenom}</dd>
            </div>
            <div>
              <dt>Courriel</dt>
              <dd>{selection.courriel}</dd>
            </div>
            <div>
              <dt>Rôle</dt>
              <dd>{selection.role}</dd>
            </div>
            <div>
              <dt>Identifiant du rôle</dt>
              <dd>{selection.idRole}</dd>
            </div>
          </dl>
        </section>
      )}
    </main>
  );
}
