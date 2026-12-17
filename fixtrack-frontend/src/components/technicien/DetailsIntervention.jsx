
import "./DetailsIntervention.css";

function formaterDate(date) {
  if (!date) return "Non renseignée";

  const valeur = new Date(date);

  if (Number.isNaN(valeur.getTime())) {
    return "Date invalide";
  }

  return valeur.toLocaleString("fr-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function DetailsIntervention({
  intervention,
  demande,
  chargement,
  erreur,
  onFermer
}) {
  return (
    <div
      className="details-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onFermer();
        }
      }}
    >
      <section
        className="details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="details-titre"
      >
        <div className="details-header">
          <div>
            <span className="details-label">
              FICHE D'INTERVENTION
            </span>

            <h2 id="details-titre">
              {intervention
                ? `Intervention #${intervention.idIntervention}`
                : "Détails de l'intervention"}
            </h2>
          </div>

          <button
            type="button"
            className="details-close"
            onClick={onFermer}
            aria-label="Fermer la fenêtre"
          >
            ×
          </button>
        </div>

        {chargement ? (
          <p>Chargement des détails...</p>
        ) : erreur ? (
          <p role="alert">{erreur}</p>
        ) : intervention ? (
          <>
            <div className="details-grid">
              <div>
                <span>Demande associée</span>
                <strong>#{intervention.idDemande}</strong>
              </div>

              <div>
                <span>Statut de l'intervention</span>
                <strong>{intervention.statut}</strong>
              </div>

              <div>
                <span>Technicien</span>
                <strong>#{intervention.idTechnicien}</strong>
              </div>

              <div>
                <span>Date d'assignation</span>
                <strong>
                  {formaterDate(intervention.dateAssignation)}
                </strong>
              </div>
            </div>

            <div className="details-history">
              <h3>Demande de maintenance</h3>

              {demande ? (
                <>
                  <p>
                    <strong>Titre :</strong>{" "}
                    {demande.titre}
                  </p>

                  <p>
                    <strong>Description :</strong>{" "}
                    {demande.description || "Non renseignée"}
                  </p>

                  <p>
                    <strong>Priorité :</strong>{" "}
                    {demande.priorite}
                  </p>

                  <p>
                    <strong>Statut de la demande :</strong>{" "}
                    {demande.statut}
                  </p>

                  <p>
                    <strong>Catégorie :</strong>{" "}
                    #{demande.idCategorie}
                  </p>

                  <p>
                    <strong>Date de création :</strong>{" "}
                    {formaterDate(demande.dateCreation)}
                  </p>
                </>
              ) : (
                <p>
                  Informations de la demande non disponibles.
                </p>
              )}
            </div>

            <div className="details-history">
              <h3>Historique de l'intervention</h3>

              <p>
                <strong>Début :</strong>{" "}
                {formaterDate(intervention.dateDebut)}
              </p>

              <p>
                <strong>Fin :</strong>{" "}
                {formaterDate(intervention.dateFin)}
              </p>
            </div>
          </>
        ) : (
          <p>Aucune information disponible.</p>
        )}
      </section>
    </div>
  );
}

export default DetailsIntervention;
