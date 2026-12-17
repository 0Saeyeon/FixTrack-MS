
import { useEffect, useRef, useState } from "react";
import "./DemandesGestionnaireModal.css";
import ListeGestionnaire from "./ListeGestionnaire";

const formaterDate = (valeur) => {
  if (!valeur) return "Non renseignée";

  const date = new Date(valeur);

  if (Number.isNaN(date.getTime())) {
    return "Date invalide";
  }

  return new Intl.DateTimeFormat("fr-CA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(date);
};

export default function RapportsGestionnaire() {
  const [rapportSelectionne, setRapportSelectionne] = useState(null);
  const modalRef = useRef(null);
  const idRapportOuvert = rapportSelectionne?.idRapport;

  useEffect(() => {
    const modal = modalRef.current;
    if (idRapportOuvert == null || !modal) return;

    const ancienneValeurOverflow = document.documentElement.style.overflow;
    if (!modal.open) modal.showModal();
    document.documentElement.style.overflow = "hidden";

    return () => {
      if (modal.open) modal.close();
      document.documentElement.style.overflow = ancienneValeurOverflow;
    };
  }, [idRapportOuvert]);

  function fermerDetails() {
    setRapportSelectionne(null);
  }

  return (
    <>
      <ListeGestionnaire
        titre="Rapports d'intervention"
        description="Consultez les comptes rendus des travaux réalisés."
        type="rapports"
        colonnes={[
          { cle: "idRapport", titre: "Rapport" },
          { cle: "idIntervention", titre: "Intervention" },
          { cle: "idDemande", titre: "Demande" },
          {
            cle: "nomTechnicien",
            titre: "Technicien",
            render: (rapport) =>
              `${rapport.prenomTechnicien} ${rapport.nomTechnicien}`
          },
          {
  cle: "descriptionTravaux",
  titre: "Travaux réalisés",
  render: (rapport) => {
    const texte = rapport.descriptionTravaux ?? "";

    return texte.length > 55
      ? `${texte.slice(0, 55)}…`
      : texte;
  }
},
          { cle: "dateRapport", titre: "Date" }
        ]}
        actions={(rapport) => (
          <button
            type="button"
            className="gestionnaire-btn-details"
            onClick={() => setRapportSelectionne(rapport)}
          >
            Voir les détails
          </button>
        )}
      />

      {rapportSelectionne && (
        <dialog
          ref={modalRef}
          className="gestionnaire-details gestionnaire-demande-modal"
          aria-labelledby="titre-rapport-modal"
          onCancel={(event) => {
            event.preventDefault();
            fermerDetails();
          }}
        >
          <div className="gestionnaire-details-entete">
            <div>
              <span className="gestionnaire-details-surtitre">
                FICHE DE RAPPORT
              </span>

              <h3 id="titre-rapport-modal">
                Rapport #{rapportSelectionne.idRapport}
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
              ["Intervention associée", rapportSelectionne.idIntervention],
              ["Demande associée", rapportSelectionne.idDemande],
              [
                "Technicien",
                `${rapportSelectionne.prenomTechnicien} ${rapportSelectionne.nomTechnicien}`
              ],
              ["Date du rapport", formaterDate(rapportSelectionne.dateRapport)]
            ].map(([libelle, valeur]) => (
              <div
                className="gestionnaire-details-champ"
                key={libelle}
              >
                <span>{libelle}</span>
                <strong>{valeur}</strong>
              </div>
            ))}

            <div className="gestionnaire-details-champ gestionnaire-details-description">
              <span>Description des travaux</span>
              <p style={{ whiteSpace: "pre-wrap" }}>
                {rapportSelectionne.descriptionTravaux ||
                  "Aucune description"}
              </p>
            </div>

            <div className="gestionnaire-details-champ gestionnaire-details-description">
              <span>Commentaires</span>
              <p style={{ whiteSpace: "pre-wrap" }}>
                {rapportSelectionne.commentaires ||
                  "Aucun commentaire"}
              </p>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
