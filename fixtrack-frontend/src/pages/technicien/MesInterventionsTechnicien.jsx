
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import SidebarTechnicien from "../../components/technicien/SidebarTechnicien";
import DetailsIntervention from "../../components/technicien/DetailsIntervention";
import RapportIntervention from "../../components/technicien/RapportIntervention";

import {
  obtenirMesInterventions,
  obtenirIntervention,
  demarrerIntervention,
  terminerIntervention
} from "../../services/interventionService";

import { obtenirDetailsDemandeTechnicien }
  from "../../services/demandeMaintenanceService";

import "./TableauDeBordTechnicien.css";
import "./EspaceTechnicien.css";

function MesInterventionsTechnicien() {
  const { utilisateur, token, seDeconnecter } = useAuth();
  const navigate = useNavigate();

  const [interventions, setInterventions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState("Toutes");
  const [traitement, setTraitement] = useState(null);

  const [detailsOuverts, setDetailsOuverts] = useState(false);
  const [interventionDetail, setInterventionDetail] = useState(null);
  const [demandeDetail, setDemandeDetail] = useState(null);
  const [chargementDetails, setChargementDetails] = useState(false);
  const [erreurDetails, setErreurDetails] = useState("");
  const [interventionRapport, setInterventionRapport] = useState(null);

  useEffect(() => {
    let actif = true;

    async function charger() {
      try {
        const resultat = await obtenirMesInterventions(token);
        if (actif) {
          setInterventions(resultat);
          setErreur("");
        }
      } catch (e) {
        if (actif) setErreur(e.message);
      } finally {
        if (actif) setChargement(false);
      }
    }

    if (token) charger();

    return () => {
      actif = false;
    };
  }, [token]);

  async function actualiser() {
    const resultat = await obtenirMesInterventions(token);
    setInterventions(resultat);
  }

  async function changerStatut(intervention, action) {
    if (traitement !== null) return;

    const verbe = action === "demarrer" ? "démarrer" : "terminer";

    if (!window.confirm(
      `Voulez-vous ${verbe} l'intervention #${intervention.idIntervention} ?`
    )) return;

    setTraitement(intervention.idIntervention);
    setErreur("");

    try {
      if (action === "demarrer") {
        await demarrerIntervention(intervention.idIntervention, token);
      } else {
        await terminerIntervention(intervention.idIntervention, token);
      }

      await actualiser();
    } catch (e) {
      setErreur(e.message);
    } finally {
      setTraitement(null);
    }
  }

  async function voirDetails(id) {
    setDetailsOuverts(true);
    setInterventionDetail(null);
    setDemandeDetail(null);
    setErreurDetails("");
    setChargementDetails(true);

    try {
      const intervention = await obtenirIntervention(id, token);
      const demande = await obtenirDetailsDemandeTechnicien(
        intervention.idDemande,
        token
      );

      setInterventionDetail(intervention);
      setDemandeDetail(demande);
    } catch (e) {
      setErreurDetails(e.message);
    } finally {
      setChargementDetails(false);
    }
  }

  const listeFiltree = interventions.filter((i) => {
    const correspondStatut =
      filtre === "Toutes" || i.statut === filtre;

    const texte =
      `${i.idIntervention} ${i.idDemande} ${i.statut} ${i.priorite ?? ""}`.toLowerCase();

    return correspondStatut &&
      texte.includes(recherche.trim().toLowerCase());
  });

  function deconnexion() {
    seDeconnecter();
    navigate("/connexion", { replace: true });
  }

  return (
    <div className="technicien-layout">
      <SidebarTechnicien />

      <main className="technicien-dashboard">
        <header>
          <h1>Mes interventions</h1>
          <button type="button" onClick={deconnexion}>
            Déconnexion
          </button>
        </header>

        <section>
          <p>ESPACE TECHNICIEN</p>
          <h2>Suivi des interventions</h2>
          <p>
            Bonjour, {utilisateur?.prenom}. Consultez et gérez
            vos interventions de maintenance.
          </p>

          <div className="technicien-interventions">
            <div className="interventions-heading">
              <h3>Interventions assignées</h3>
              <span>{listeFiltree.length} résultat(s)</span>
            </div>

            <div className="espace-filtres">
              <input
                type="search"
                placeholder="Rechercher une intervention..."
                aria-label="Rechercher une intervention"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
              />

              <select
                aria-label="Filtrer par statut"
                value={filtre}
                onChange={(e) => setFiltre(e.target.value)}
              >
                <option value="Toutes">Toutes</option>
                <option value="Assignee">À effectuer</option>
                <option value="EnCours">En cours</option>
                <option value="Terminee">Terminées</option>
              </select>
            </div>

            {erreur && <p role="alert" className="espace-erreur">{erreur}</p>}

            {chargement ? (
              <p>Chargement des interventions...</p>
            ) : listeFiltree.length === 0 ? (
              <p>Aucune intervention correspondante.</p>
            ) : (
              <div className="interventions-list">
                {listeFiltree.map((i) => (
                  <div
                    className="intervention-item"
                    key={i.idIntervention}
                  >
                    <strong>Intervention #{i.idIntervention}</strong>
                    <span>Demande #{i.idDemande}</span>
                    <span>Statut : {i.statut}</span>
                    <span>Priorité : {i.priorite || "Non renseignée"}</span>

                    {i.statut === "Assignee" && (
                      <button
                        type="button"
                        className="intervention-start-btn"
                        disabled={traitement !== null}
                        onClick={() => changerStatut(i, "demarrer")}
                      >
                        {traitement === i.idIntervention
                          ? "Traitement..."
                          : "Démarrer"}
                      </button>
                    )}

                    {i.statut === "EnCours" && (
                      <button
                        type="button"
                        className="intervention-finish-btn"
                        disabled={traitement !== null}
                        onClick={() => changerStatut(i, "terminer")}
                      >
                        {traitement === i.idIntervention
                          ? "Traitement..."
                          : "Terminer"}
                      </button>
                    )}

                    <button
                      type="button"
                      className="intervention-details-btn"
                      onClick={() => voirDetails(i.idIntervention)}
                    >
                      Voir les détails
                    </button>

                    <button
                      type="button"
                      className="intervention-details-btn"
                      onClick={() => setInterventionRapport(i)}
                    >
                      {i.statut === "Terminee"
                        ? "Consulter / rédiger le rapport"
                        : "Rapport d'intervention"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {detailsOuverts && (
          <DetailsIntervention
            intervention={interventionDetail}
            demande={demandeDetail}
            chargement={chargementDetails}
            erreur={erreurDetails}
            onFermer={() => setDetailsOuverts(false)}
          />
        )}

        {interventionRapport && (
          <RapportIntervention
            intervention={interventionRapport}
            token={token}
            onFermer={() => setInterventionRapport(null)}
          />
        )}
      </main>
    </div>
  );
}

export default MesInterventionsTechnicien;
