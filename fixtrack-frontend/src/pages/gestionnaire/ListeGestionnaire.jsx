
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { chargerRessource, chargerTechniciens } from "../../services/gestionnaireService";
import {
  PRIORITES, STATUTS, CLES_ID, filtrerLignes, optionsTechniciens,
  nomTechnicien, classePriorite
} from "./filtresGestionnaire";
import "./FiltresGestionnaire.css";

// ==========================================
// Formatage des valeurs
// ==========================================
function formaterValeur(valeur, cle) {
  if (valeur == null) {
    return "—";
  }

  const champsDate = [
    "dateCreation",
    "dateAssignation",
    "dateDebut",
    "dateFin",
    "dateRapport"
  ];

  // Formatage des dates
  if (champsDate.includes(cle)) {
    const date = new Date(valeur);

    if (!Number.isNaN(date.getTime())) {
      return new Intl.DateTimeFormat("fr-CA", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(date);
    }
  }

  // Traduction des statuts d'intervention
  if (cle === "statut") {
    const statuts = {
      Assignee: "Assignée",
      EnCours: "En cours",
      Terminee: "Terminée"
    };

    return statuts[valeur] ?? String(valeur);
  }

  return String(valeur);
}

// ==========================================
// Composant principal
// ==========================================
export default function ListeGestionnaire({
  titre,
  description,
  type,
  colonnes,
  actions,
  version = 0
}) {
  const { token } = useAuth();

  const [donnees, setDonnees] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");
  const [actualisation, setActualisation] = useState(0);
  const [filtreStatut, setFiltreStatut] = useState("");
  const [filtrePriorite, setFiltrePriorite] = useState("");
  const [filtreTechnicien, setFiltreTechnicien] = useState("");
  const [annuaire, setAnnuaire] = useState({});

  const avecStatut = type === "demandes" || type === "interventions";
  const avecPriorite = avecStatut;
  const avecTechnicien = type === "interventions" || type === "rapports";
  const filtresActifs = Boolean(recherche || filtreStatut || filtrePriorite || filtreTechnicien);

  useEffect(() => {
    if (type !== "interventions" || !token) return;
    let actif = true;
    setAnnuaire({});
    chargerTechniciens(token).then((techniciens) => {
      if (!actif) return;
      setAnnuaire(Object.fromEntries(techniciens.map((t) => [
        String(t.idUtilisateur), [t.prenom, t.nom].filter(Boolean).join(" ")
      ])));
    }).catch(() => {
      // La liste des interventions reste utilisable par ID si l'annuaire est indisponible.
      if (actif) setAnnuaire({});
    });
    return () => { actif = false; };
  }, [type, token, actualisation]);

  // ==========================================
  // Chargement des données
  // ==========================================
  useEffect(() => {
    let actif = true;

    async function charger() {
      setChargement(true);
      setErreur("");

      try {
        const resultat = await chargerRessource(type, token);

        if (actif) {
          setDonnees(resultat);
        }
      } catch (e) {
        if (actif) {
          setErreur(e.message);
        }
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    if (token) {
      charger();
    } else {
      setChargement(false);
    }

    return () => {
      actif = false;
    };
  }, [type, token, actualisation, version]);

  // ==========================================
  // Recherche et filtrage
  // ==========================================
  function valeurColonne(element, colonne) {
    if (type === "interventions" && colonne.cle === "idTechnicien") {
      return nomTechnicien(element, annuaire);
    }
    return colonne.render
      ? colonne.render(element)
      : formaterValeur(element[colonne.cle], colonne.cle);
  }

  const techniciens = useMemo(() =>
    optionsTechniciens(donnees, annuaire, filtreTechnicien),
    [donnees, annuaire, filtreTechnicien]
  );

  const resultats = filtrerLignes(donnees, {
    type,
    recherche,
    statut: avecStatut ? filtreStatut : "",
    priorite: avecPriorite ? filtrePriorite : "",
    technicien: avecTechnicien ? filtreTechnicien : "",
    champsRecherche: (element) => [
      ...colonnes.map((colonne) => valeurColonne(element, colonne)),
      element.description,
      element.descriptionTravaux,
      element.commentaires
    ]
  });

  function reinitialiserFiltres() {
    setRecherche("");
    setFiltreStatut("");
    setFiltrePriorite("");
    setFiltreTechnicien("");
  }

  // ==========================================
  // Affichage
  // ==========================================
  return (
    <section className="gestionnaire-section">
      <div className="gestionnaire-introduction">
        <span className="gestionnaire-sur-titre">
          GESTION IMMOBILIÈRE
        </span>

        <h2>{titre}</h2>
        <p>{description}</p>
      </div>

      <div className="gestionnaire-panneau">
        <div className="gestionnaire-barre">
          <input
            type="search"
            aria-label={`Rechercher dans ${titre}`}
            placeholder="Rechercher..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />

          <button
            type="button"
            onClick={() =>
              setActualisation((n) => n + 1)
            }
          >
            Actualiser
          </button>
        </div>

        {(avecStatut || avecPriorite || avecTechnicien) && (
          <div className="gestionnaire-filtres">
            {avecStatut && (
              <label>
                Statut
                <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
                  <option value="">Tous les statuts</option>
                  {STATUTS[type].map(([valeur, libelle]) => (
                    <option key={valeur} value={valeur}>{libelle}</option>
                  ))}
                </select>
              </label>
            )}
            {avecPriorite && (
              <label>
                Priorité
                <select value={filtrePriorite} onChange={(e) => setFiltrePriorite(e.target.value)}>
                  <option value="">Toutes les priorités</option>
                  {PRIORITES.map((priorite) => (
                    <option key={priorite} value={priorite}>{priorite}</option>
                  ))}
                </select>
              </label>
            )}
            {avecTechnicien && (
              <label>
                Technicien
                <select value={filtreTechnicien} onChange={(e) => setFiltreTechnicien(e.target.value)}>
                  <option value="">Tous les techniciens</option>
                  {techniciens.map(([id, nom]) => (
                    <option key={id} value={id}>{nom}</option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              className="gestionnaire-filtres-reset"
              onClick={reinitialiserFiltres}
              disabled={!filtresActifs}
            >
              Réinitialiser
            </button>
          </div>
        )}

        {!chargement && !erreur && (
          <p className="gestionnaire-filtres-compteur" role="status">
            {resultats.length} résultat(s) sur {donnees.length}
          </p>
        )}

        {chargement ? (
          <p>Chargement...</p>
        ) : erreur ? (
          <p
            role="alert"
            className="gestionnaire-erreur"
          >
            {erreur}
          </p>
        ) : resultats.length === 0 ? (
          <p>Aucun résultat trouvé.</p>
        ) : (
          <div className="gestionnaire-table-scroll">
            <table className="gestionnaire-table">
              <thead>
                <tr>
                  {colonnes.map((colonne) => (
                    <th key={colonne.cle}>
                      {colonne.titre}
                    </th>
                  ))}

                  {actions && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {resultats.map((element, index) => (
                  <tr
                    key={
                      element[CLES_ID[type]] ?? index
                    }
                  >
                    {colonnes.map((colonne) => {
                      const valeur = valeurColonne(element, colonne);

                      return (
                        <td key={colonne.cle}>
                          {colonne.cle === "statut" ? (
                            <span
                              className={`gestionnaire-statut ${
                                String(
                                  element.statut ?? ""
                                )
                                  .toLowerCase()
                                  .normalize("NFD")
                                  .replace(
                                    /[\u0300-\u036f]/g,
                                    ""
                                  )
                                  .replace(/\s+/g, "-")
                              }`}
                            >
                              {valeur}
                            </span>
                          ) : colonne.cle === "priorite" ? (
                            <span className={`gestionnaire-priorite-badge ${classePriorite(element.priorite)}`}>
                              {valeur}
                            </span>
                          ) : (
                            valeur
                          )}
                        </td>
                      );
                    })}

                    {actions && (
                      <td>
                        {actions(
                          element,
                          () =>
                            setActualisation(
                              (n) => n + 1
                            )
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
