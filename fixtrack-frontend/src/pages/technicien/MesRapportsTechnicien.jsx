
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import SidebarTechnicien from "../../components/technicien/SidebarTechnicien";
import RapportIntervention from "../../components/technicien/RapportIntervention";

import { obtenirMesInterventions } from "../../services/interventionService";
import { obtenirRapportParIntervention } from "../../services/rapportInterventionService";

import "./TableauDeBordTechnicien.css";

function MesRapportsTechnicien() {
  const { utilisateur, token, seDeconnecter } = useAuth();
  const navigate = useNavigate();

  const [rapports, setRapports] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const [interventionSelectionnee, setInterventionSelectionnee] =
    useState(null);

  useEffect(() => {
    let actif = true;

    async function chargerRapports() {
      setChargement(true);
      setErreur("");

      try {
        const interventions =
          await obtenirMesInterventions(token);

        const resultats = await Promise.all(
          interventions.map(async (intervention) => {
            const rapport =
              await obtenirRapportParIntervention(
                intervention.idIntervention,
                token
              );

            if (!rapport) return null;

            return {
              ...rapport,
              intervention
            };
          })
        );

        if (actif) {
          setRapports(
            resultats
              .filter(Boolean)
              .sort(
                (a, b) =>
                  new Date(b.dateRapport) -
                  new Date(a.dateRapport)
              )
          );
        }
      } catch (error) {
        if (actif) {
          setErreur(
            error instanceof Error
              ? error.message
              : "Impossible de charger les rapports."
          );
        }
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    if (token) {
      chargerRapports();
    } else {
      setErreur("Session non disponible.");
      setChargement(false);
    }

    return () => {
      actif = false;
    };
  }, [token]);

  function handleDeconnexion() {
    seDeconnecter();
    navigate("/connexion", { replace: true });
  }

  function handleRapportEnregistre(rapportModifie) {
  if (!rapportModifie?.idRapport) return;

  setRapports((rapportsActuels) =>
    rapportsActuels
      .map((rapport) =>
        rapport.idRapport === rapportModifie.idRapport
          ? {
              ...rapport,
              ...rapportModifie,
              intervention: rapport.intervention
            }
          : rapport
      )
      .sort(
        (a, b) =>
          new Date(b.dateRapport) -
          new Date(a.dateRapport)
      )
  );
}

  function formaterDate(date) {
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
      minute: "2-digit"
    });
  }

  return (
    <div className="technicien-layout">
      <SidebarTechnicien />

      <main className="technicien-dashboard">
        <header>
          <h1>Mes rapports</h1>

          <button
            type="button"
            onClick={handleDeconnexion}
          >
            Déconnexion
          </button>
        </header>

        <section>
          <p>ESPACE TECHNICIEN</p>

          <h2>Mes rapports d'intervention</h2>

          <p>
            Bonjour, {utilisateur?.prenom}.
            Retrouvez ici les rapports associés à vos
            interventions de maintenance.
          </p>

          <div className="technicien-interventions">
            <div className="interventions-heading">
              <h3>Rapports d'intervention</h3>
              <span>
                {chargement
                  ? "Chargement..."
                  : `${rapports.length} rapport(s)`}
              </span>
            </div>

            {chargement ? (
              <p>Chargement des rapports...</p>
            ) : erreur ? (
              <p role="alert">{erreur}</p>
            ) : rapports.length === 0 ? (
              <p>
                Aucun rapport d'intervention disponible.
              </p>
            ) : (
              <div className="interventions-list">
                {rapports.map((rapport) => (
                  <div
                    className="intervention-item"
                    key={rapport.idRapport}
                  >
                    <strong>
                      Rapport #{rapport.idRapport}
                    </strong>

                    <span>
                      Intervention #{rapport.idIntervention}
                    </span>

                    <span>
                      {formaterDate(rapport.dateRapport)}
                    </span>

                    <button
                      type="button"
                      className="intervention-details-btn"
                      onClick={() =>
                        setInterventionSelectionnee(
                          rapport.intervention
                        )
                      }
                    >
                      Consulter / Modifier
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

       {interventionSelectionnee && (
  <RapportIntervention
    intervention={interventionSelectionnee}
    token={token}
    onFermer={() =>
      setInterventionSelectionnee(null)
    }
    onRapportEnregistre={handleRapportEnregistre}
  />
)}
      </main>
    </div>
  );
}

export default MesRapportsTechnicien;
