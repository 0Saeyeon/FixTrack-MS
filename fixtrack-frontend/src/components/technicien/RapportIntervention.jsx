
import { useEffect, useState } from "react";
import {
  creerRapport,
  modifierRapport,
  obtenirRapportParIntervention
} from "../../services/rapportInterventionService";

import "./RapportIntervention.css";

function formaterDateRapport(date) {
  if (!date) return "Date non disponible";

  const valeur = new Date(date);

  if (Number.isNaN(valeur.getTime())) {
    return "Date invalide";
  }

  return valeur.toLocaleString("fr-CA", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

function RapportIntervention({
  intervention,
  token,
  onFermer
}) {
  const [rapport, setRapport] = useState(null);
  const [descriptionTravaux, setDescriptionTravaux] =
    useState("");
  const [commentaires, setCommentaires] = useState("");

  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] =
    useState(false);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");
  const [modeEdition, setModeEdition] = useState(false);

  const idIntervention = intervention.idIntervention;
  const estTerminee = intervention.statut === "Terminee";

  useEffect(() => {
    let actif = true;

    async function chargerRapport() {
      setChargement(true);
      setErreur("");
      setSucces("");
      setRapport(null);
      setDescriptionTravaux("");
      setCommentaires("");
      setModeEdition(false);

      try {
        const resultat =
          await obtenirRapportParIntervention(
            idIntervention,
            token
          );

        if (!actif) return;

        setRapport(resultat);

        if (resultat) {
          setDescriptionTravaux(
            resultat.descriptionTravaux || ""
          );
          setCommentaires(resultat.commentaires || "");
        }
      } catch (error) {
        if (actif) {
          setErreur(error.message);
        }
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    chargerRapport();

    return () => {
      actif = false;
    };
  }, [idIntervention, token]);

  async function handleEnregistrer(e) {
    e.preventDefault();

    if (enregistrement) return;

    setErreur("");
    setSucces("");

    const description = descriptionTravaux.trim();

    if (description.length < 10) {
      setErreur(
        "La description doit contenir au moins 10 caractères."
      );
      return;
    }

    const donnees = {
      descriptionTravaux: description,
      commentaires: commentaires.trim()
    };

    setEnregistrement(true);

    try {
      let resultat;

      if (rapport) {
        resultat = await modifierRapport(
          rapport.idRapport,
          donnees,
          token
        );
      } else {
        if (!estTerminee) {
          throw new Error(
            "L'intervention doit être terminée."
          );
        }

        resultat = await creerRapport(
          idIntervention,
          donnees,
          token
        );
      }

      setRapport(resultat);
      setDescriptionTravaux(resultat.descriptionTravaux);
      setCommentaires(resultat.commentaires || "");
      setModeEdition(false);

      setSucces(
        rapport
          ? "Rapport modifié avec succès."
          : "Rapport créé avec succès."
      );
    } catch (error) {
      setErreur(error.message);
    } finally {
      setEnregistrement(false);
    }
  }

  function handleAnnulerModification() {
    if (rapport) {
      setDescriptionTravaux(
        rapport.descriptionTravaux || ""
      );
      setCommentaires(rapport.commentaires || "");
    }

    setModeEdition(false);
    setErreur("");
    setSucces("");
  }

  const afficherFormulaire =
    !rapport || modeEdition;

  return (
    <div
      className="rapport-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onFermer();
        }
      }}
    >
      <section
        className="rapport-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rapport-titre"
      >
        <header className="rapport-header">
          <div>
            <span className="rapport-eyebrow">
              FIXTRACK M&S · ESPACE TECHNICIEN
            </span>

            <h2 id="rapport-titre">
              Rapport d'intervention
            </h2>

            <p>Intervention #{idIntervention}</p>
          </div>

          <button
            type="button"
            className="rapport-close"
            onClick={onFermer}
            aria-label="Fermer"
          >
            ×
          </button>
        </header>

        {chargement ? (
          <p className="rapport-message">
            Chargement du rapport...
          </p>
        ) : (
          <>
            <div className="rapport-status">
              <span>Statut de l'intervention</span>
              <strong>{intervention.statut}</strong>
            </div>

            {erreur && (
              <p className="rapport-erreur" role="alert">
                {erreur}
              </p>
            )}

            {succes && (
              <p className="rapport-succes" role="status">
                {succes}
              </p>
            )}

            {!rapport && !estTerminee ? (
              <div className="rapport-notice">
                <h3>Intervention non terminée</h3>
                <p>
                  Le rapport pourra être créé lorsque
                  l'intervention sera terminée.
                </p>
              </div>
            ) : afficherFormulaire ? (
              <form onSubmit={handleEnregistrer}>
                <div className="rapport-field">
                  <label htmlFor="descriptionTravaux">
                    Description des travaux *
                  </label>

                  <textarea
                    id="descriptionTravaux"
                    value={descriptionTravaux}
                    onChange={(e) =>
                      setDescriptionTravaux(e.target.value)
                    }
                    rows={6}
                    minLength={10}
                    required
                    placeholder="Décrivez les travaux effectués..."
                  />

                  <small>
                    Minimum 10 caractères.
                  </small>
                </div>

                <div className="rapport-field">
                  <label htmlFor="commentaires">
                    Commentaires et recommandations
                  </label>

                  <textarea
                    id="commentaires"
                    value={commentaires}
                    onChange={(e) =>
                      setCommentaires(e.target.value)
                    }
                    rows={4}
                    placeholder="Observations complémentaires..."
                  />
                </div>

                <div className="rapport-actions">
                  {rapport && (
                    <button
                      type="button"
                      className="rapport-btn-secondary"
                      onClick={handleAnnulerModification}
                      disabled={enregistrement}
                    >
                      Annuler
                    </button>
                  )}

                  <button
                    type="submit"
                    className="rapport-btn-primary"
                    disabled={
                      enregistrement ||
                      descriptionTravaux.trim().length < 10
                    }
                  >
                    {enregistrement
                      ? "Enregistrement..."
                      : rapport
                        ? "Enregistrer les modifications"
                        : "Créer le rapport"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="rapport-consultation">
                <div className="rapport-field">
                  <span className="rapport-field-title">
                    Description des travaux
                  </span>

                  <p>{rapport.descriptionTravaux}</p>
                </div>

                <div className="rapport-field">
                  <span className="rapport-field-title">
                    Commentaires
                  </span>

                  <p>
                    {rapport.commentaires ||
                      "Aucun commentaire."}
                  </p>
                </div>

                <div className="rapport-meta">
                  <span>
                    Rapport #{rapport.idRapport}
                  </span>

                  <span>
                    {formaterDateRapport(rapport.dateRapport)}
                 </span>
                </div>

                <button
                  type="button"
                  className="rapport-btn-primary"
                  onClick={() => {
                    setModeEdition(true);
                    setErreur("");
                    setSucces("");
                  }}
                >
                  Modifier le rapport
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default RapportIntervention;
