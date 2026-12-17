
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import SidebarTechnicien from "../../components/technicien/SidebarTechnicien";
import { obtenirMesInterventions } from "../../services/interventionService";

import "./TableauDeBordTechnicien.css";
import "./EspaceTechnicien.css";

function CalendrierTechnicien() {
  const { token, seDeconnecter } = useAuth();
  const navigate = useNavigate();

  const [mois, setMois] = useState(() => {
    const maintenant = new Date();
    return new Date(
      maintenant.getFullYear(),
      maintenant.getMonth(),
      1
    );
  });

  const [interventions, setInterventions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [jourSelectionne, setJourSelectionne] = useState(null);

  useEffect(() => {
    let actif = true;

    async function charger() {
      try {
        const resultat = await obtenirMesInterventions(token);
        if (actif) setInterventions(resultat);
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

  const annee = mois.getFullYear();
  const numeroMois = mois.getMonth();

  const premierJour = new Date(annee, numeroMois, 1);
  const decalage = (premierJour.getDay() + 6) % 7;
  const joursDansMois = new Date(
    annee,
    numeroMois + 1,
    0
  ).getDate();

  const jours = [
    ...Array(decalage).fill(null),
    ...Array.from(
      { length: joursDansMois },
      (_, index) => index + 1
    )
  ];

  function interventionsDuJour(jour) {
    return interventions.filter((intervention) => {
      if (!intervention.dateAssignation) return false;

      const date = new Date(intervention.dateAssignation);

      return !Number.isNaN(date.getTime()) &&
        date.getFullYear() === annee &&
        date.getMonth() === numeroMois &&
        date.getDate() === jour;
    });
  }

  function changerMois(decalageMois) {
    setMois(new Date(annee, numeroMois + decalageMois, 1));
    setJourSelectionne(null);
  }

  const titreMois = mois.toLocaleDateString("fr-CA", {
    month: "long",
    year: "numeric"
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
          <h1>Mon calendrier</h1>
          <button type="button" onClick={deconnexion}>
            Déconnexion
          </button>
        </header>

        <section>
          <p>ESPACE TECHNICIEN</p>
          <h2>Calendrier des interventions</h2>
          <p>
            Retrouvez vos interventions selon leur date
            d'assignation.
          </p>

          <div className="technicien-interventions">
            <div className="espace-calendrier-header">
              <button
                type="button"
                onClick={() => changerMois(-1)}
                aria-label="Mois précédent"
              >
                ‹
              </button>

              <h3>{titreMois}</h3>

              <button
                type="button"
                onClick={() => changerMois(1)}
                aria-label="Mois suivant"
              >
                ›
              </button>
            </div>

            {erreur && <p role="alert">{erreur}</p>}

            {chargement ? (
              <p>Chargement du calendrier...</p>
            ) : (
              <>
                <div className="espace-calendrier">
                  {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]
                    .map((nom) => (
                      <div className="espace-jour-nom" key={nom}>
                        {nom}
                      </div>
                    ))}

                  {jours.map((jour, index) => {
                    if (jour === null) {
                      return (
                        <div
                          key={`vide-${index}`}
                          className="espace-jour-vide"
                        />
                      );
                    }

                    const evenements = interventionsDuJour(jour);

                    return (
                      <button
                        type="button"
                        key={jour}
                        className={
                          "espace-jour" +
                          (jourSelectionne === jour
                            ? " selectionne"
                            : "")
                        }
                        onClick={() => setJourSelectionne(jour)}
                      >
                        <strong>{jour}</strong>
                        {evenements.length > 0 && (
                          <span className="espace-jour-indicateur">
                            {evenements.length} intervention(s)
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {jourSelectionne !== null && (
                  <div className="espace-jour-details">
                    <h3>
                      Interventions du {jourSelectionne} {titreMois}
                    </h3>

                    {interventionsDuJour(jourSelectionne).length === 0 ? (
                      <p>Aucune intervention assignée à cette date.</p>
                    ) : (
                      interventionsDuJour(jourSelectionne).map((i) => (
                        <div key={i.idIntervention}>
                          <strong>
                            Intervention #{i.idIntervention}
                          </strong>
                          <p>
                            Demande #{i.idDemande} — {i.statut}
                          </p>
                          <button
                            type="button"
                            className="espace-bouton"
                            onClick={() =>
                              navigate("/technicien/interventions")
                            }
                          >
                            Voir mes interventions
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default CalendrierTechnicien;
