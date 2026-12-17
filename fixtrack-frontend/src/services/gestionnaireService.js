
import API_URL from "./api";

const ROUTES = {
  immeubles: "/api/Immeubles",
  logements: "/api/Logements",
  demandes: "/api/DemandesMaintenance",
  interventions: "/api/Interventions",
  rapports: "/api/RapportsIntervention",
  techniciens: "/api/Utilisateurs/techniciens",

  assignation: (idDemande) =>
    `/api/Interventions/demandes/${idDemande}/assignation`
};

// Remplacer les valeurs null uniquement après avoir
// confirmé les routes GET dans Swagger.

async function requete(chemin, token, options = {}) {
  if (!chemin) {
    throw new Error(
      "Endpoint non configuré. Vérifiez gestionnaireService.js."
    );
  }

  const reponse = await fetch(`${API_URL}${chemin}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers
    }
  });

  if (!reponse.ok) {
    let message = `Erreur HTTP ${reponse.status}`;

    try {
      const erreur = await reponse.json();
      message = erreur.message || erreur.title || message;
    } catch {
      // Réponse sans corps JSON.
    }

    throw new Error(message);
  }

    if (reponse.status === 204) return null;

    const texte = await reponse.text();

    if (!texte) return null;

    return JSON.parse(texte);
}

function normaliserListe(resultat) {
  if (Array.isArray(resultat)) return resultat;
  if (Array.isArray(resultat?.items)) return resultat.items;
  if (Array.isArray(resultat?.data)) return resultat.data;

  throw new Error(
    "Le format de la liste API est différent du format attendu."
  );
}

export async function chargerRessource(type, token) {
  if (!Object.prototype.hasOwnProperty.call(ROUTES, type)) {
    throw new Error("Type de ressource inconnu.");
  }

  const resultat = await requete(ROUTES[type], token);
  return normaliserListe(resultat);
}

export async function assignerTechnicien(
  idDemande,
  idTechnicien,
  token
) {
  if (!Number.isInteger(idDemande) || idDemande <= 0 ||
      !Number.isInteger(idTechnicien) || idTechnicien <= 0) {
    throw new Error("Identifiants invalides.");
  }

  return requete(ROUTES.assignation(idDemande), token, {
    method: "POST",
    body: JSON.stringify({ idTechnicien })
  });
}


export async function creerImmeuble(donnees, token) {
  return requete("/api/Immeubles", token, {
    method: "POST",
    body: JSON.stringify({
      adresse: donnees.adresse.trim(),
      ville: donnees.ville.trim()
    })
  });
}

export async function modifierImmeuble(id, donnees, token) {
  return requete(`/api/Immeubles/${id}`, token, {
    method: "PUT",
    body: JSON.stringify({
      adresse: donnees.adresse.trim(),
      ville: donnees.ville.trim()
    })
  });
}

export async function consulterImmeuble(id, token) {
  return requete(`/api/Immeubles/${id}`, token);
}


export async function consulterLogement(id, token) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Identifiant du logement invalide.");
  }

  return requete(`/api/Logements/${id}`, token);
}

export async function creerLogement(donnees, token) {
  const numero = donnees.numero?.trim();

  if (!numero || numero.length > 20) {
    throw new Error(
      "Le numéro du logement doit contenir entre 1 et 20 caractères."
    );
  }

  if (
    !Number.isInteger(donnees.idImmeuble) ||
    donnees.idImmeuble <= 0
  ) {
    throw new Error("Sélectionne un immeuble valide.");
  }

  return requete("/api/Logements", token, {
    method: "POST",
    body: JSON.stringify({
      numero,
      idImmeuble: donnees.idImmeuble,
      idLocataire: donnees.idLocataire ?? null
    })
  });
}

export async function modifierLogement(id, donnees, token) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Identifiant du logement invalide.");
  }

  const numero = donnees.numero?.trim();

  if (!numero || numero.length > 20) {
    throw new Error(
      "Le numéro du logement doit contenir entre 1 et 20 caractères."
    );
  }

  if (
    !Number.isInteger(donnees.idImmeuble) ||
    donnees.idImmeuble <= 0
  ) {
    throw new Error("Sélectionne un immeuble valide.");
  }

  return requete(`/api/Logements/${id}`, token, {
    method: "PUT",
    body: JSON.stringify({
      numero,
      idImmeuble: donnees.idImmeuble,
      idLocataire: donnees.idLocataire ?? null
    })
  });
}


export async function modifierPrioriteDemande(idDemande, priorite, token) {
  if (!token) {
    throw new Error("Authentification requise.");
  }
  if (!Number.isInteger(idDemande) || idDemande <= 0) {
    throw new Error("Identifiant de demande invalide.");
  }
  if (!["Urgente", "Haute", "Normale", "Basse"].includes(priorite)) {
    throw new Error("Priorité de demande invalide.");
  }

  return requete(
    `/api/DemandesMaintenance/${idDemande}/priorite`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify({ priorite })
    }
  );
}

export async function modifierStatutDemande(idDemande, statut, token) {
  if (!Number.isInteger(idDemande) || idDemande <= 0) {
    throw new Error("Identifiant de demande invalide.");
  }

  const statutsAutorises = [
    "Ouvert",
    "En cours",
    "Résolu",
    "Fermé"
  ];

  if (!statutsAutorises.includes(statut)) {
    throw new Error("Statut de demande invalide.");
  }

  return requete(
    `/api/DemandesMaintenance/${idDemande}/statut`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify({ statut })
    }
  );
}


export async function chargerTechniciens(token) {
  const resultat = await requete(ROUTES.techniciens, token);

  return normaliserListe(resultat);
}


