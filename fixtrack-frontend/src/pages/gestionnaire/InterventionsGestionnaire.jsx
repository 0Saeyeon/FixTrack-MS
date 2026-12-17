
import { useEffect, useRef, useState } from "react";
import "./DemandesGestionnaireModal.css";
import ListeGestionnaire from "./ListeGestionnaire";

export default function InterventionsGestionnaire() {
  const [interventionSelectionnee, setInterventionSelectionnee] =
    useState(null);
  const modalRef = useRef(null);
  const idInterventionOuverte = interventionSelectionnee?.idIntervention;

  useEffect(() => {
    const modal = modalRef.current;
    if (idInterventionOuverte == null || !modal) return;

    const ancienneValeurOverflow = document.documentElement.style.overflow;
    if (!modal.open) modal.showModal();
    document.documentElement.style.overflow = "hidden";

    return () => {
      if (modal.open) modal.close();
      document.documentElement.style.overflow = ancienneValeurOverflow;
    };
  }, [idInterventionOuverte]);

  function fermerDetails() {
    setInterventionSelectionnee(null);
  }

  return (
    <>
      <ListeGestionnaire
        titre="Suivi des interventions"
        description="Consultez les interventions et les techniciens assignés."
        type="interventions"
        colonnes={[
          { cle: "idIntervention", titre: "Intervention" },
          { cle: "idDemande", titre: "Demande" },
          { cle: "idTechnicien", titre: "Technicien" },
          { cle: "dateAssignation", titre: "Assignation" },
          { cle: "statut", titre: "Statut" },
          { cle: "priorite", titre: "Priorité" }
        ]}
        actions={(intervention) => (
          <button
            type="button"
            className="gestionnaire-btn-details"
            onClick={() => setInterventionSelectionnee(intervention)}
          >
            Voir les détails
          </button>
        )}
      />

      {interventionSelectionnee && (
        <dialog
          ref={modalRef}
          className="gestionnaire-details gestionnaire-demande-modal"
          aria-labelledby="titre-intervention-modal"
          onCancel={(event) => {
            event.preventDefault();
            fermerDetails();
          }}
        >
          <div className="gestionnaire-details-entete">
            <div>
              <span className="gestionnaire-details-surtitre">
                FICHE D'INTERVENTION
              </span>
              <h3 id="titre-intervention-modal">
                Intervention #{interventionSelectionnee.idIntervention}
              </h3>
            </div>

            <button
              type="button"
              className="gestionnaire-btn-fermer"
              autoFocus
              onClick={fermerDetails}
            >
              Fermer
            </button>
          </div>

          <div className="gestionnaire-details-grille">
            {[
              ["Demande associée", interventionSelectionnee.idDemande],
              ["Technicien (ID)", interventionSelectionnee.idTechnicien],
              ["Statut", interventionSelectionnee.statut],
              ["Priorité", interventionSelectionnee.priorite],
              ["Date d'assignation", interventionSelectionnee.dateAssignation],
              ["Date de début", interventionSelectionnee.dateDebut],
              ["Date de fin", interventionSelectionnee.dateFin]
            ].map(([libelle, valeur]) => (
              <div className="gestionnaire-details-champ" key={libelle}>
                <span>{libelle}</span>
                <strong>
                  {valeur == null
                    ? "Non renseignée"
                    : libelle.startsWith("Date")
                      ? new Date(valeur).toLocaleString("fr-CA")
                      : String(valeur)}
                </strong>
              </div>
            ))}
          </div>
        </dialog>
      )}
    </>
  );
}
