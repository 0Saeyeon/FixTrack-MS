import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { chargerRessource } from "../../services/gestionnaireService";
import { classePriorite, statistiquesGestionnaire } from "./statistiquesGestionnaire";
import "./TableauDeBordGestionnaire.css";

const ressources = [
  { cle: "immeubles", titre: "immeubles" },
  { cle: "logements", titre: "logements" },
  { cle: "demandes", titre: "demandes" },
  { cle: "interventions", titre: "interventions" }
];

const modules = [
  { titre: "Immeubles", chemin: "/gestionnaire/immeubles", description: "Consulter le parc immobilier." },
  { titre: "Logements", chemin: "/gestionnaire/logements", description: "Gérer les logements et leurs affectations." },
  { titre: "Demandes", chemin: "/gestionnaire/demandes", description: "Traiter les demandes de maintenance." },
  { titre: "Interventions", chemin: "/gestionnaire/interventions", description: "Suivre les travaux et les techniciens." },
  { titre: "Rapports", chemin: "/gestionnaire/rapports", description: "Consulter les rapports d’intervention." }
];

const listesVides = () => ({ immeubles: null, logements: null, demandes: null, interventions: null });
const formatDate = new Intl.DateTimeFormat("fr-CA", { day:"numeric", month:"short", year:"numeric" });
const formatHeure = new Intl.DateTimeFormat("fr-CA", { hour:"2-digit", minute:"2-digit" });
const formatJour = new Intl.DateTimeFormat("fr-CA", { weekday:"long", day:"numeric", month:"long", year:"numeric" });

function dateCourte(valeur) {
  if (!valeur) return "—";
  const date = new Date(valeur);
  return Number.isNaN(date.getTime()) ? "—" : formatDate.format(date);
}

function valeurStatistique(valeur) {
  return valeur == null ? "—" : valeur.toLocaleString("fr-CA");
}

function CarteIndicateur({ titre, valeur, note, chemin, accent = false }) {
  return (
    <Link to={chemin} className={`ftg-indicateur${accent ? " ftg-indicateur-accent" : ""}`}>
      <div className="ftg-indicateur-entete">
        <span>{titre}</span><span className="ftg-fleche" aria-hidden="true">↗</span>
      </div>
      <strong>{valeurStatistique(valeur)}</strong>
      <span className="ftg-indicateur-note">{note}</span>
    </Link>
  );
}

function Repartition({ titre, description, groupes, total, chemin, libelle, chargement }) {
  const pourcentage = nombre => total > 0 ? Math.round(nombre / total * 100) : 0;
  return (
    <article className="ftg-panneau">
      <div className="ftg-panneau-entete">
        <div><h3>{titre}</h3><p>{description}</p></div>
        <Link to={chemin} className="ftg-lien">{libelle} →</Link>
      </div>
      {groupes === null ? (
        <p className="ftg-etat">{chargement ? "Chargement des données…" : "Données indisponibles."}</p>
      ) : (
        <div className="ftg-repartition">
          <div className="ftg-total">
            <strong>{valeurStatistique(total)}</strong>
            <span>au total</span>
          </div>
          <div className="ftg-barre" aria-hidden="true">
            {groupes.map(groupe => (
              <span key={groupe.cle} style={{
                width: `${total > 0 ? groupe.nombre / total * 100 : 0}%`,
                backgroundColor: groupe.couleur
              }} />
            ))}
          </div>
          <ul className="ftg-legende">
            {groupes.map(groupe => (
              <li key={groupe.cle}>
                <span className="ftg-legende-titre">
                  <i style={{ backgroundColor: groupe.couleur }} aria-hidden="true" />
                  {groupe.titre}
                </span>
                <span className="ftg-legende-valeur">
                  <strong>{groupe.nombre}</strong><small>{pourcentage(groupe.nombre)} %</small>
                </span>
              </li>
            ))}
          </ul>
          {total === 0 && <p className="ftg-etat ftg-petite-note">Aucun élément enregistré pour le moment.</p>}
        </div>
      )}
    </article>
  );
}

function statutIntervention(valeur) {
  if (valeur === undefined) return "Indisponible";
  if (valeur === null) return "Non assignée";
  return ({ Assignee:"Assignée", EnCours:"En cours", Terminee:"Terminée" })[valeur] ?? valeur;
}

export default function TableauDeBordGestionnaire() {
  const { utilisateur, token } = useAuth();
  const [version, setVersion] = useState(0);
  const [resultat, setResultat] = useState({
    donnees: listesVides(), erreurs: [], chargement: true, actualise: null
  });

  function actualiser() {
    setResultat({ donnees: listesVides(), erreurs: [], chargement: true, actualise: null });
    setVersion(ancienne => ancienne + 1);
  }

  useEffect(() => {
    let actif = true;
    async function charger() {
      const resultats = await Promise.allSettled(
        ressources.map(ressource => chargerRessource(ressource.cle, token))
      );
      if (!actif) return;
      const donnees = listesVides();
      const erreurs = [];
      resultats.forEach((reponse, index) => {
        const ressource = ressources[index];
        if (reponse.status === "fulfilled") donnees[ressource.cle] = reponse.value;
        else erreurs.push(ressource.titre);
      });
      setResultat({ donnees, erreurs, chargement: false, actualise: new Date() });
    }
    if (token) charger();
    return () => { actif = false; };
  }, [token, version]);

  const stats = useMemo(() => statistiquesGestionnaire(resultat.donnees), [resultat.donnees]);
  const noteIndisponible = resultat.chargement ? "Chargement…" : "Données indisponibles";

  return (
    <section className="gestionnaire-section ftg-dashboard" aria-labelledby="ftg-titre" aria-busy={resultat.chargement}>
      <div className="ftg-titre-ligne">
        <div>
          <p className="ftg-date">{formatJour.format(new Date())}</p>
          <h2 id="ftg-titre">Tableau de bord</h2>
          <p className="ftg-bienvenue">Bienvenue, {utilisateur?.prenom || "Gestionnaire"}. Suivez vos opérations de maintenance.</p>
        </div>
        <div className="ftg-actualisation">
          <button type="button" className="ftg-actualiser" onClick={actualiser} disabled={resultat.chargement}>
            <span aria-hidden="true">↻</span> {resultat.chargement ? "Chargement…" : "Actualiser"}
          </button>
          {resultat.actualise && <small>Actualisé à {formatHeure.format(resultat.actualise)}</small>}
        </div>
      </div>

      {resultat.erreurs.length > 0 && (
        <div className="ftg-erreur" role="alert">
          Impossible de charger : {resultat.erreurs.join(", ")}. Les indicateurs concernés restent indisponibles. Vérifiez l’API ou votre session, puis actualisez.
        </div>
      )}

      <h3 className="ftg-section-titre">Aperçu des opérations</h3>
      <div className="ftg-indicateurs">
        <CarteIndicateur titre="Immeubles" valeur={stats.immeubles}
          note={stats.immeubles == null ? noteIndisponible : "Dans le parc immobilier"}
          chemin="/gestionnaire/immeubles" accent />
        <CarteIndicateur titre="Logements" valeur={stats.logements}
          note={stats.logements == null ? noteIndisponible : stats.occupation == null ? "Aucun logement" : `${stats.occupants} affectés · ${stats.occupation} %`}
          chemin="/gestionnaire/logements" />
        <CarteIndicateur titre="Demandes à traiter" valeur={stats.demandesActives}
          note={stats.urgentes == null ? noteIndisponible : `${stats.urgentes} urgente${stats.urgentes > 1 ? "s" : ""} · Ouvertes ou en cours`}
          chemin="/gestionnaire/demandes" />
        <CarteIndicateur titre="Interventions actives" valeur={stats.interventionsActives}
          note={stats.interventionsActives == null ? noteIndisponible : "Assignées ou en cours"}
          chemin="/gestionnaire/interventions" />
      </div>

      <div className="ftg-graphiques">
        <Repartition titre="Demandes par statut" description="Suivi des demandes de maintenance"
          groupes={stats.statutsDemandes} total={stats.totalDemandes}
          chemin="/gestionnaire/demandes" libelle="Voir les demandes" chargement={resultat.chargement} />
        <Repartition titre="État des interventions" description="Progression des travaux assignés"
          groupes={stats.statutsInterventions} total={stats.totalInterventions}
          chemin="/gestionnaire/interventions" libelle="Voir les travaux" chargement={resultat.chargement} />
      </div>

      <article className="ftg-panneau ftg-demandes">
        <div className="ftg-panneau-entete">
          <div><h3>Demandes à suivre</h3><p>Demandes actives classées par priorité, puis par date récente.</p></div>
          <Link className="ftg-lien" to="/gestionnaire/demandes">Toutes les demandes →</Link>
        </div>
        {stats.demandesPrioritaires === null ? (
          <p className="ftg-etat">{resultat.chargement ? "Chargement…" : "Demandes indisponibles."}</p>
        ) : stats.demandesPrioritaires.length === 0 ? (
          <p className="ftg-etat">Aucune demande ouverte ou en cours.</p>
        ) : (
          <div className="ftg-table-defilement">
            <table className="ftg-table">
              <thead>
                <tr><th scope="col">Demande</th><th scope="col">Priorité</th><th scope="col">Statut</th><th scope="col">Intervention</th><th scope="col">Créée le</th></tr>
              </thead>
              <tbody>
                {stats.demandesPrioritaires.map(demande => (
                  <tr key={demande.idDemande}>
                    <td data-label="Demande"><strong>{demande.titre || "Sans titre"}</strong><small>#{demande.idDemande}</small></td>
                    <td data-label="Priorité"><span className={`ftg-statut ftg-priorite-${classePriorite(demande.priorite)}`}>{demande.priorite || "Non renseignée"}</span></td>
                    <td data-label="Statut"><span className={`ftg-statut ${demande.statut === "En cours" ? "ftg-en-cours" : "ftg-ouvert"}`}>{demande.statut}</span></td>
                    <td data-label="Intervention">{statutIntervention(demande.etatIntervention)}</td>
                    <td data-label="Créée le">{dateCourte(demande.dateCreation)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>

      <h3 className="ftg-section-titre ftg-section-modules">Accès rapides</h3>
      <div className="ftg-modules">
        {modules.map(module => (
          <Link to={module.chemin} key={module.chemin} className="ftg-module">
            <div><strong>{module.titre}</strong><span>{module.description}</span></div>
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
