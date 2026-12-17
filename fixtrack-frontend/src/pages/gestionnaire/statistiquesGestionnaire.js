// Calculs purs à partir des réponses API. null = indisponible, [] = liste vide.
const normaliser = valeur => String(valeur ?? "")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]/g, "");

const statutsDemandes = [
  { cle: "ouvert", titre: "Ouvertes", couleur: "#a9824b" },
  { cle: "encours", titre: "En cours", couleur: "#64828b" },
  { cle: "resolu", titre: "Résolues", couleur: "#54836f" },
  { cle: "ferme", titre: "Fermées", couleur: "#a3a8a3" }
];

const statutsInterventions = [
  { cle: "assignee", titre: "Assignées", couleur: "#a9824b" },
  { cle: "encours", titre: "En cours", couleur: "#64828b" },
  { cle: "terminee", titre: "Terminées", couleur: "#54836f" }
];

export function classePriorite(priorite) {
  const cle = normaliser(priorite);
  if (["urgente", "urgent", "critique"].includes(cle)) return "urgente";
  if (["haute", "haut", "elevee", "eleve"].includes(cle)) return "haute";
  if (["normale", "normal", "moyenne", "moyen"].includes(cle)) return "normale";
  if (["basse", "bas", "faible"].includes(cle)) return "basse";
  return "inconnue";
}

const poids = { urgente: 3, haute: 2, normale: 1, basse: 0, inconnue: -1 };

function repartition(liste, groupes) {
  if (!Array.isArray(liste)) return null;
  const resultat = groupes.map(groupe => ({
    ...groupe,
    nombre: liste.filter(element => normaliser(element.statut) === groupe.cle).length
  }));
  const autres = liste.length - resultat.reduce((somme, groupe) => somme + groupe.nombre, 0);
  if (autres > 0) resultat.push({ cle: "autre", titre: "Autres", couleur: "#dad7cf", nombre: autres });
  return resultat;
}

const dateNumerique = valeur => {
  const date = Date.parse(valeur);
  return Number.isFinite(date) ? date : -Infinity;
};

export function statistiquesGestionnaire({ immeubles, logements, demandes, interventions }) {
  const occupants = Array.isArray(logements)
    ? logements.filter(logement => logement.idLocataire != null).length : null;
  const actifs = Array.isArray(demandes)
    ? demandes.filter(demande => ["ouvert", "encours"].includes(normaliser(demande.statut))) : null;
  const urgentes = actifs === null ? null : actifs.filter(demande => classePriorite(demande.priorite) === "urgente").length;
  const interventionsActives = Array.isArray(interventions)
    ? interventions.filter(intervention => ["assignee", "encours"].includes(normaliser(intervention.statut))).length : null;

  // Une demande ne peut avoir qu'une seule intervention selon l'index unique de l'API.
  const interventionsParDemande = new Map(
    (Array.isArray(interventions) ? interventions : []).map(i => [i.idDemande, i])
  );
  const demandesPrioritaires = actifs === null ? null : [...actifs]
    .sort((a,b) => poids[classePriorite(b.priorite)] - poids[classePriorite(a.priorite)]
      || (dateNumerique(b.dateCreation) - dateNumerique(a.dateCreation))
      || (Number(b.idDemande) - Number(a.idDemande)))
    .slice(0,6)
    .map(demande => ({
      ...demande,
      etatIntervention: Array.isArray(interventions)
        ? (interventionsParDemande.get(demande.idDemande)?.statut ?? null)
        : undefined
    }));

  return {
    immeubles: Array.isArray(immeubles) ? immeubles.length : null,
    logements: Array.isArray(logements) ? logements.length : null,
    occupants,
    occupation: Array.isArray(logements) && logements.length
      ? Math.round(occupants * 100 / logements.length) : null,
    demandesActives: actifs === null ? null : actifs.length,
    totalDemandes: Array.isArray(demandes) ? demandes.length : null,
    urgentes,
    interventionsActives,
    totalInterventions: Array.isArray(interventions) ? interventions.length : null,
    statutsDemandes: repartition(demandes, statutsDemandes),
    statutsInterventions: repartition(interventions, statutsInterventions),
    demandesPrioritaires
  };
}
