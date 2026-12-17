
import { useAuth } from "../../contexts/AuthContext";
import "./TableauDeBordTechnicien.css";
import { compterUrgentesActives } from "./prioritesTechnicien";
import SidebarTechnicien from "../../components/technicien/SidebarTechnicien";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  obtenirMesInterventions,
  demarrerIntervention,
  terminerIntervention,
  obtenirIntervention
} from "../../services/interventionService";
import DetailsIntervention from "../../components/technicien/DetailsIntervention";
import { obtenirDetailsDemandeTechnicien }
  from "../../services/demandeMaintenanceService";
import RapportIntervention from "../../components/technicien/RapportIntervention";


function TableauDeBordTechnicien() {
  const { utilisateur, token, seDeconnecter } = useAuth();
  const navigate = useNavigate();
  
  const [interventions, setInterventions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [interventionEnTraitement, setInterventionEnTraitement] =
  useState(null);
  const [detailsOuverts, setDetailsOuverts] = useState(false);
const [interventionSelectionnee, setInterventionSelectionnee] = useState(null);
const [demandeSelectionnee, setDemandeSelectionnee] = useState(null);
const [chargementDetails, setChargementDetails] = useState(false);
const [erreurDetails, setErreurDetails] = useState("");
const [rapportOuvert, setRapportOuvert] = useState(false);
const [interventionRapport, setInterventionRapport] =
  useState(null);

  useEffect(() => {
    let actif = true;

    async function chargerInterventions() {
      setChargement(true);
      setErreur("");

      try {
        const donnees = await obtenirMesInterventions(token);

        if (actif) {
          setInterventions(donnees);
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

    chargerInterventions();

    return () => {
      actif = false;
    };
  }, [token]);

  const statistiques = {
    aEffectuer: interventions.filter(
      (i) => i.statut === "Assignee"
    ).length,

    enCours: interventions.filter(
      (i) => i.statut === "EnCours"
    ).length,

    terminees: interventions.filter(
      (i) => i.statut === "Terminee"
    ).length,

    urgentes: compterUrgentesActives(interventions)
  };


  function handleDeconnexion() {
    seDeconnecter();
    navigate("/connexion", { replace: true });
  }

  
async function handleDemarrer(idIntervention) {
  if (interventionEnTraitement !== null) return;

  const confirmation = window.confirm(
    `Voulez-vous démarrer l'intervention #${idIntervention} ?`
  );

  if (!confirmation) return;

  setInterventionEnTraitement(idIntervention);
  setErreur("");

  try {
    await demarrerIntervention(idIntervention, token);

    const donnees = await obtenirMesInterventions(token);

    setInterventions(donnees);
  } catch (error) {
    setErreur(
      error instanceof Error
        ? error.message
        : "Une erreur inattendue est survenue."
    );
  } finally {
    setInterventionEnTraitement(null);
  }
}

async function handleTerminer(idIntervention) {
  if (interventionEnTraitement !== null) return;

  const confirmation = window.confirm(
    `Voulez-vous terminer l'intervention #${idIntervention} ?`
  );

  if (!confirmation) return;

  setInterventionEnTraitement(idIntervention);
  setErreur("");

  try {
    await terminerIntervention(idIntervention, token);

    const donnees = await obtenirMesInterventions(token);

    setInterventions(donnees);
  } catch (error) {
    setErreur(
      error instanceof Error
        ? error.message
        : "Une erreur inattendue est survenue."
    );
  } finally {
    setInterventionEnTraitement(null);
  }
}



async function handleVoirDetails(idIntervention) {
  setDetailsOuverts(true);
  setInterventionSelectionnee(null);
  setDemandeSelectionnee(null);
  setErreurDetails("");
  setChargementDetails(true);

  try {
    const intervention = await obtenirIntervention(
      idIntervention,
      token
    );

    const demande = await obtenirDetailsDemandeTechnicien(
      intervention.idDemande,
      token
    );

    setInterventionSelectionnee(intervention);
    setDemandeSelectionnee(demande);
  } catch (error) {
    setErreurDetails(
      error instanceof Error
        ? error.message
        : "Impossible de charger les détails."
    );
  } finally {
    setChargementDetails(false);
  }
}


function handleFermerDetails() {
  setDetailsOuverts(false);
  setInterventionSelectionnee(null);
  setDemandeSelectionnee(null);
  setErreurDetails("");
}

function handleOuvrirRapport(intervention) {
  setInterventionRapport(intervention);
  setRapportOuvert(true);
}

function handleFermerRapport() {
  setRapportOuvert(false);
  setInterventionRapport(null);
}


  return (
    <div className="technicien-layout">
      <SidebarTechnicien />

      <main className="technicien-dashboard">
        <header>
          <h1>Tableau de bord</h1>

          <button
            type="button"
            onClick={handleDeconnexion}
          >
            Déconnexion
          </button>
        </header>

        <section>
          <p>ESPACE TECHNICIEN</p>

          <h2>Bonjour, {utilisateur?.prenom}</h2>

          <p>
            Bienvenue dans votre espace de gestion
            des interventions de maintenance.
          </p>

          
            <div className="technicien-stats">
              {[
                ["À effectuer", statistiques.aEffectuer, "Interventions en attente"],
                ["En cours", statistiques.enCours, "Interventions commencées"],
                ["Terminées", statistiques.terminees, "Interventions complétées"],
                ["Urgentes", statistiques.urgentes, statistiques.urgentes === null ? "Priorité non disponible" : "Interventions urgentes actives"]
              ].map(([titre, valeur, description]) => (
                <article className="stat-card" key={titre}>
                  <span className="stat-label">{titre}</span>

                  <strong className="stat-value">
                    {chargement || erreur || valeur === null ? "—" : valeur}
                  </strong>

                  <span className="stat-description">
                    {description}
                  </span>
                </article>
              ))}
          </div>


          <div className="technicien-interventions">
            <div className="interventions-heading">
              <h3>Mes interventions</h3>
              <span>Suivi des travaux</span>
            </div>

            
           {chargement ? (
             <p>Chargement des interventions...</p>
          ) : erreur ? (
           <p role="alert">{erreur}</p>
          ) : interventions.length === 0 ? (
           <p>Aucune intervention assignée pour le moment.</p>
          ) : (
           <div className="interventions-list">
             {interventions.map((intervention) => (
           <div
             className="intervention-item"
            key={intervention.idIntervention}
         >
            <strong>
              Intervention #{intervention.idIntervention}
           </strong>

           <span>
             Demande #{intervention.idDemande}
           </span>

           <span>
             Statut : {intervention.statut}
           </span>

           <span>Priorité : {intervention.priorite || "Non renseignée"}</span>
           {intervention.statut === "Assignee" && (
              <button
                type="button"
                className="intervention-start-btn"
                disabled={interventionEnTraitement !== null}
                onClick={() =>
                    handleDemarrer(intervention.idIntervention)
                }
              >
                {interventionEnTraitement === intervention.idIntervention
                  ? "Démarrage..."
                  : "Démarrer"}
              </button>
            )}

            
{intervention.statut === "EnCours" && (
  <button
    type="button"
    className="intervention-finish-btn"
    disabled={interventionEnTraitement !== null}
    onClick={() =>
      handleTerminer(intervention.idIntervention)
    }
  >
    {interventionEnTraitement === intervention.idIntervention
      ? "Terminaison..."
      : "Terminer"}
  </button>
)}

<button
  type="button"
  className="intervention-details-btn"
  onClick={() =>
    handleVoirDetails(intervention.idIntervention)
  }
>
  Voir les détails
</button>

<button
  type="button"
  className="intervention-details-btn"
  onClick={() => handleOuvrirRapport(intervention)}
>
  {intervention.statut === "Terminee"
    ? "Consulter / rédiger le rapport"
    : "Rapport d'intervention"}
</button>



             </div>
          ))}
             </div>
           )}


{detailsOuverts && (
  <DetailsIntervention
    intervention={interventionSelectionnee}
    demande={demandeSelectionnee}
    chargement={chargementDetails}
    erreur={erreurDetails}
    onFermer={handleFermerDetails}
  />
)}

            
          </div>
        </section>
        {rapportOuvert && interventionRapport && (
  <RapportIntervention
    intervention={interventionRapport}
    token={token}
    onFermer={handleFermerRapport}
  />
)}
      </main>
    </div>
  );
}


export default TableauDeBordTechnicien;
