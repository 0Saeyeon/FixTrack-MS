
import { useEffect, useRef, useState } from "react";
import "./DemandesGestionnaireModal.css";
import ListeGestionnaire from "./ListeGestionnaire";
import {
  modifierStatutDemande,
  modifierPrioriteDemande,
  chargerTechniciens,
  assignerTechnicien
} from "../../services/gestionnaireService";
import { useAuth } from "../../contexts/AuthContext";

const STATUTS = ["Ouvert", "En cours", "Résolu", "Fermé"];
const PRIORITES = ["Urgente", "Haute", "Normale", "Basse"];

export default function DemandesGestionnaire() {
  const { token } = useAuth();
  const modalRef = useRef(null);

  const [demandeSelectionnee, setDemandeSelectionnee] = useState(null);
  const [nouveauStatut, setNouveauStatut] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);
  const [erreurStatut, setErreurStatut] = useState("");
  const [succesStatut, setSuccesStatut] = useState("");
  const [actualisation, setActualisation] = useState(0);
  const [nouvellePriorite, setNouvellePriorite] = useState("");
  const [enregistrementPriorite, setEnregistrementPriorite] = useState(false);
  const [erreurPriorite, setErreurPriorite] = useState("");
  const [succesPriorite, setSuccesPriorite] = useState("");

  const [techniciens, setTechniciens] = useState([]);
  const [idTechnicien, setIdTechnicien] = useState("");
  const [chargementTechniciens, setChargementTechniciens] = useState(false);
  const [erreurTechniciens, setErreurTechniciens] = useState("");
  const [assignationEnCours, setAssignationEnCours] = useState(false);
  const [erreurAssignation, setErreurAssignation] = useState("");
  const [succesAssignation, setSuccesAssignation] = useState("");

  const modificationsEnCours = enregistrement || assignationEnCours || enregistrementPriorite;
  const prioriteModifiable = ["Ouvert", "En cours"].includes(demandeSelectionnee?.statut);

  const idDemandeOuverte = demandeSelectionnee?.idDemande;

  // <dialog> rend le reste de la page inactif et gère la navigation au clavier.
  useEffect(() => {
    const modal = modalRef.current;
    if (idDemandeOuverte == null || !modal) return;

    const ancienneValeurOverflow = document.documentElement.style.overflow;
    if (!modal.open) modal.showModal();
    document.documentElement.style.overflow = "hidden";

    return () => {
      if (modal.open) modal.close();
      document.documentElement.style.overflow = ancienneValeurOverflow;
    };
  }, [idDemandeOuverte]);

  useEffect(() => {
    if (!demandeSelectionnee || demandeSelectionnee.statut !== "Ouvert") {
      return;
    }

    let actif = true;

    async function recupererTechniciens() {
      setChargementTechniciens(true);
      setErreurTechniciens("");

      try {
        const resultat = await chargerTechniciens(token);

        if (actif) {
          setTechniciens(resultat);
        }
      } catch (e) {
        if (actif) {
          setErreurTechniciens(e.message);
        }
      } finally {
        if (actif) {
          setChargementTechniciens(false);
        }
      }
    }

    if (token) {
      recupererTechniciens();
    }

    return () => {
      actif = false;
    };
  }, [demandeSelectionnee?.idDemande, demandeSelectionnee?.statut, token]);

  function ouvrirDetails(demande) {
    if (modificationsEnCours) return;

    setDemandeSelectionnee(demande);
    setNouveauStatut(demande.statut);
    setNouvellePriorite(PRIORITES.includes(demande.priorite) ? demande.priorite : "");
    setErreurPriorite("");
    setSuccesPriorite("");
    setErreurStatut("");
    setSuccesStatut("");

    setTechniciens([]);
    setIdTechnicien("");
    setErreurTechniciens("");
    setErreurAssignation("");
    setSuccesAssignation("");
  }

  function fermerDetails() {
    if (modificationsEnCours) return;

    setDemandeSelectionnee(null);
    setNouveauStatut("");
    setNouvellePriorite("");
    setErreurPriorite("");
    setSuccesPriorite("");
    setErreurStatut("");
    setSuccesStatut("");
    setIdTechnicien("");
    setErreurAssignation("");
    setSuccesAssignation("");
  }

  async function enregistrerPriorite() {
    if (!demandeSelectionnee || !token ||
        modificationsEnCours || !prioriteModifiable) return;

    if (!PRIORITES.includes(nouvellePriorite) ||
        nouvellePriorite === demandeSelectionnee.priorite) {
      setErreurPriorite("Sélectionnez une nouvelle priorité valide.");
      return;
    }

    setEnregistrementPriorite(true);
    setErreurPriorite("");
    setSuccesPriorite("");

    try {
      const resultat = await modifierPrioriteDemande(
        Number(demandeSelectionnee.idDemande),
        nouvellePriorite,
        token
      );
      const priorite = resultat?.priorite ?? nouvellePriorite;
      setDemandeSelectionnee((precedent) => ({ ...precedent, priorite }));
      setNouvellePriorite(priorite);
      setSuccesPriorite("Priorité modifiée avec succès.");
      setActualisation((n) => n + 1);
    } catch (e) {
      setErreurPriorite(e.message);
    } finally {
      setEnregistrementPriorite(false);
    }
  }

  async function enregistrerStatut() {
    if (!demandeSelectionnee || !token ||
        modificationsEnCours) {
      return;
    }

    if (nouveauStatut === demandeSelectionnee.statut) {
      setErreurStatut("Sélectionne un statut différent du statut actuel.");
      return;
    }

    setEnregistrement(true);
    setErreurStatut("");
    setSuccesStatut("");

    try {
      const resultat = await modifierStatutDemande(
        Number(demandeSelectionnee.idDemande),
        nouveauStatut,
        token
      );

      const statutMisAJour = resultat?.statut ?? nouveauStatut;

      setDemandeSelectionnee((precedent) => ({
        ...precedent,
        statut: statutMisAJour
      }));

      setNouveauStatut(statutMisAJour);
      setSuccesStatut("Statut modifié avec succès.");
      setActualisation((n) => n + 1);
    } catch (e) {
      setErreurStatut(e.message);
    } finally {
      setEnregistrement(false);
    }
  }

  async function enregistrerAssignation() {
    if (!demandeSelectionnee || !token ||
        modificationsEnCours) {
      return;
    }

    if (demandeSelectionnee.statut !== "Ouvert") {
      setErreurAssignation(
        "Seule une demande ouverte peut être assignée."
      );
      return;
    }

    const id = Number(idTechnicien);

    if (!Number.isInteger(id) || id <= 0 ||
        !techniciens.some((t) => t.idUtilisateur === id)) {
      setErreurAssignation("Sélectionne un technicien valide.");
      return;
    }

    setAssignationEnCours(true);
    setErreurAssignation("");
    setSuccesAssignation("");

    try {
      const resultat = await assignerTechnicien(
        Number(demandeSelectionnee.idDemande),
        id,
        token
      );

      const statutMisAJour = resultat?.statutDemande ?? "En cours";

      setDemandeSelectionnee((precedent) => ({
        ...precedent,
        statut: statutMisAJour
      }));

      setNouveauStatut(statutMisAJour);
      setSuccesStatut("");
      setSuccesAssignation(
        resultat?.message ?? "Technicien assigné avec succès."
      );
      setActualisation((n) => n + 1);
    } catch (e) {
      setErreurAssignation(e.message);
    } finally {
      setAssignationEnCours(false);
    }
  }

  return (
    <>
      <ListeGestionnaire
        version={actualisation}
        titre="Demandes de maintenance"
        description="Consultez les demandes, leurs priorités et leur état d'avancement."
        type="demandes"
        colonnes={[
          { cle: "idDemande", titre: "ID" },
          { cle: "titre", titre: "Titre" },
          { cle: "priorite", titre: "Priorité" },
          { cle: "statut", titre: "Statut" },
          { cle: "dateCreation", titre: "Date de création" },
          { cle: "idLocataire", titre: "Locataire (ID)" }
        ]}
        actions={(demande) => (
          <button
            type="button"
            className="gestionnaire-btn-details"
            onClick={() => ouvrirDetails(demande)}
            disabled={modificationsEnCours}
          >
            Voir les détails
          </button>
        )}
      />

      {demandeSelectionnee && (
        <dialog
          ref={modalRef}
          className="gestionnaire-details gestionnaire-demande-modal"
          aria-labelledby="titre-demande-modal"
          onCancel={(event) => {
            event.preventDefault();
            fermerDetails();
          }}
        >
          <div className="gestionnaire-details-entete">
            <div>
              <span className="gestionnaire-details-surtitre">
                FICHE DE MAINTENANCE
              </span>
              <h3 id="titre-demande-modal">Demande #{demandeSelectionnee.idDemande}</h3>
            </div>

            <button
              type="button"
              className="gestionnaire-btn-fermer"
              autoFocus
              onClick={fermerDetails}
              disabled={modificationsEnCours}
            >
              Fermer
            </button>
          </div>

          <div className="gestionnaire-details-grille">
            <div className="gestionnaire-details-champ">
              <span>Titre</span>
              <strong>{demandeSelectionnee.titre}</strong>
            </div>

            <div className="gestionnaire-details-champ">
              <span>Priorité</span>
              <strong>{demandeSelectionnee.priorite}</strong>
            </div>

            <div className="gestionnaire-details-champ">
              <span>Statut actuel</span>
              <strong>{demandeSelectionnee.statut}</strong>
            </div>

            <div className="gestionnaire-details-champ">
              <span>Locataire (ID)</span>
              <strong>{demandeSelectionnee.idLocataire}</strong>
            </div>

            <div className="gestionnaire-details-champ">
              <span>Catégorie (ID)</span>
              <strong>{demandeSelectionnee.idCategorie}</strong>
            </div>

            <div className="gestionnaire-details-champ">
              <span>Date de création</span>
              <strong>
                {new Date(
                  demandeSelectionnee.dateCreation
                ).toLocaleString("fr-CA")}
              </strong>
            </div>

            <div className="gestionnaire-details-champ gestionnaire-details-description">
              <span>Description du problème</span>
              <p>
                {demandeSelectionnee.description || "Aucune description."}
              </p>
            </div>

            <div className="gestionnaire-details-champ gestionnaire-details-description">
              <span>Modifier la priorité de la demande</span>
              {prioriteModifiable ? (
                <div className="gestionnaire-statut-formulaire">
                  <select
                    aria-label="Nouvelle priorité de la demande"
                    value={nouvellePriorite}
                    onChange={(e) => {
                      setNouvellePriorite(e.target.value);
                      setErreurPriorite("");
                      setSuccesPriorite("");
                    }}
                    disabled={modificationsEnCours}
                  >
                    <option value="" disabled>Choisir une priorité</option>
                    {PRIORITES.map((priorite) => (
                      <option key={priorite} value={priorite}>{priorite}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="gestionnaire-btn-details"
                    onClick={enregistrerPriorite}
                    disabled={
                      modificationsEnCours ||
                      !PRIORITES.includes(nouvellePriorite) ||
                      nouvellePriorite === demandeSelectionnee.priorite
                    }
                  >
                    {enregistrementPriorite
                      ? "Enregistrement..."
                      : "Enregistrer la priorité"}
                  </button>
                </div>
              ) : (
                <small>La priorité des demandes résolues ou fermées ne peut pas être modifiée.</small>
              )}
              {erreurPriorite && (
                <p className="gestionnaire-erreur" role="alert">{erreurPriorite}</p>
              )}
              {succesPriorite && (
                <p className="gestionnaire-succes" role="status">{succesPriorite}</p>
              )}
            </div>

            <div className="gestionnaire-details-champ gestionnaire-details-description">
              <span>Modifier le statut de la demande</span>

              <div className="gestionnaire-statut-formulaire">
                <select
                  aria-label="Nouveau statut de la demande"
                  value={nouveauStatut}
                  onChange={(e) => {
                    setNouveauStatut(e.target.value);
                    setErreurStatut("");
                    setSuccesStatut("");
                  }}
                  disabled={modificationsEnCours}
                >
                  {STATUTS.map((statut) => (
                    <option key={statut} value={statut}>
                      {statut}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="gestionnaire-btn-details"
                  onClick={enregistrerStatut}
                  disabled={
                    modificationsEnCours ||
                    nouveauStatut === demandeSelectionnee.statut
                  }
                >
                  {enregistrement
                    ? "Enregistrement..."
                    : "Enregistrer le statut"}
                </button>
              </div>

              {erreurStatut && (
                <p className="gestionnaire-erreur" role="alert">
                  {erreurStatut}
                </p>
              )}

              {succesStatut && (
                <p className="gestionnaire-succes" role="status">
                  {succesStatut}
                </p>
              )}

              <small>
                Les changements de statut sont soumis aux règles
                de validation du backend.
              </small>
            </div>

            {demandeSelectionnee.statut === "Ouvert" && (
              <div className="gestionnaire-details-champ gestionnaire-details-description">
                <span>Assignation d'un technicien</span>

                <div className="gestionnaire-statut-formulaire">
                  <select
                    aria-label="Technicien à assigner"
                    value={idTechnicien}
                    onChange={(e) => {
                      setIdTechnicien(e.target.value);
                      setErreurAssignation("");
                    }}
                    disabled={
                      chargementTechniciens ||
                      modificationsEnCours
                    }
                  >
                    <option value="">
                      {chargementTechniciens
                        ? "Chargement des techniciens..."
                        : "Sélectionner un technicien"}
                    </option>

                    {techniciens.map((technicien) => (
                      <option
                        key={technicien.idUtilisateur}
                        value={technicien.idUtilisateur}
                      >
                        {technicien.prenom} {technicien.nom}
                        {" — ID "}{technicien.idUtilisateur}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="gestionnaire-btn-details"
                    onClick={enregistrerAssignation}
                    disabled={
                      !idTechnicien ||
                      chargementTechniciens ||
                      modificationsEnCours
                    }
                  >
                    {assignationEnCours
                      ? "Assignation..."
                      : "Assigner le technicien"}
                  </button>
                </div>

                {erreurTechniciens && (
                  <p className="gestionnaire-erreur" role="alert">
                    {erreurTechniciens}
                  </p>
                )}

                {erreurAssignation && (
                  <p className="gestionnaire-erreur" role="alert">
                    {erreurAssignation}
                  </p>
                )}

                <small>
                  Seules les demandes ouvertes peuvent être assignées.
                </small>
              </div>
            )}

            {succesAssignation && (
              <div className="gestionnaire-details-champ gestionnaire-details-description">
                <p className="gestionnaire-succes" role="status">
                  {succesAssignation}
                </p>
              </div>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
