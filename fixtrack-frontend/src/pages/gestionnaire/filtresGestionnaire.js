export const PRIORITES = ["Urgente", "Haute", "Normale", "Basse"];

export const STATUTS = {
  demandes: [
    ["Ouvert", "Ouvert"],
    ["En cours", "En cours"],
    ["Résolu", "Résolu"],
    ["Fermé", "Fermé"]
  ],
  interventions: [
    ["Assignee", "Assignée"],
    ["EnCours", "En cours"],
    ["Terminee", "Terminée"]
  ]
};

export const CLES_ID = {
  demandes: "idDemande",
  interventions: "idIntervention",
  rapports: "idRapport",
  immeubles: "idImmeuble",
  logements: "idLogement"
};

export function normaliserTexte(valeur) {
  return String(valeur ?? "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function nomTechnicien(element, annuaire) {
  const id = String(element.idTechnicien ?? "");
  const nomRapport = [element.prenomTechnicien, element.nomTechnicien]
    .filter(Boolean).join(" ").trim();
  const nom = nomRapport || annuaire[id];
  return id ? (nom ? `${nom} (#${id})` : `Technicien #${id}`) : "—";
}

export function optionsTechniciens(donnees, annuaire, selection = "") {
  const options = new Map();
  for (const element of donnees) {
    if (element.idTechnicien != null) {
      options.set(String(element.idTechnicien), nomTechnicien(element, annuaire));
    }
  }
  if (selection && !options.has(selection)) {
    options.set(selection, nomTechnicien({ idTechnicien: selection }, annuaire));
  }
  return [...options.entries()].sort((a, b) => a[1].localeCompare(b[1], "fr", { numeric: true }));
}

export function filtrerLignes(donnees, {
  type, recherche = "", statut = "", priorite = "", technicien = "",
  champsRecherche = () => []
}) {
  const mot = normaliserTexte(recherche);
  const correspondanceId = mot.match(/^#?(\d+)$/);
  return donnees.filter((element) => {
    if (statut && element.statut !== statut) return false;
    if (priorite && element.priorite !== priorite) return false;
    if (technicien && String(element.idTechnicien ?? "") !== technicien) return false;
    if (!mot) return true;
    if (correspondanceId) {
      const cle = CLES_ID[type];
      return Boolean(cle) && Number(element[cle]) === Number(correspondanceId[1]);
    }
    return champsRecherche(element).some((valeur) =>
      normaliserTexte(valeur).includes(mot)
    );
  });
}

export function classePriorite(priorite) {
  return {
    Urgente: "urgente",
    Haute: "haute",
    Normale: "normale",
    Basse: "basse"
  }[priorite] || "inconnue";
}
