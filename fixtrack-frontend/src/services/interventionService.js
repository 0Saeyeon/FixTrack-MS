
import API_URL from "./api";

export async function obtenirMesInterventions(token) {
  if (!token) {
    throw new Error("Authentification requise.");
  }

  let response;

  try {
    response = await fetch(
      `${API_URL}/api/Interventions/mes-interventions`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`
        }
      }
    );
  } catch {
    throw new Error(
      "Impossible de joindre le serveur FixTrack."
    );
  }

  if (response.status === 401) {
    throw new Error(
      "Votre session est expirée ou invalide. Reconnectez-vous."
    );
  }

  if (response.status === 403) {
    throw new Error(
      "Vous n'avez pas l'autorisation de consulter ces interventions."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Erreur lors du chargement des interventions (${response.status}).`
    );
  }

  const interventions = await response.json();

  if (!Array.isArray(interventions)) {
    throw new Error(
      "Format de réponse inattendu pour les interventions."
    );
  }

  return interventions;
}


export async function demarrerIntervention(idIntervention, token) {
  if (!token) {
    throw new Error("Authentification requise.");
  }

  if (!Number.isInteger(idIntervention) || idIntervention <= 0) {
    throw new Error("Identifiant d'intervention invalide.");
  }

  let response;

  try {
    response = await fetch(
      `${API_URL}/api/Interventions/${idIntervention}/demarrer`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json"
        }
      }
    );
  } catch {
    throw new Error(
      "Impossible de joindre le serveur FixTrack."
    );
  }

  if (response.status === 401) {
    throw new Error("Session invalide ou expirée.");
  }

  if (response.status === 403) {
    throw new Error(
      "Vous n'êtes pas autorisé à démarrer cette intervention."
    );
  }

  if (response.status === 404) {
    throw new Error("Intervention introuvable.");
  }

  if (response.status === 409) {
    throw new Error(
      "Cette intervention ne peut pas être démarrée dans son état actuel."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Erreur lors du démarrage (${response.status}).`
    );
  }

  if (response.status === 204) {
    return null;
  }

  const contenu = await response.text();

  if (!contenu) {
    return null;
  }

  try {
    return JSON.parse(contenu);
  } catch {
    return contenu;
  }
}

export async function terminerIntervention(idIntervention, token) {
  if (!token) {
    throw new Error("Authentification requise.");
  }

  if (!Number.isInteger(idIntervention) || idIntervention <= 0) {
    throw new Error("Identifiant d'intervention invalide.");
  }

  let response;

  try {
    response = await fetch(
      `${API_URL}/api/Interventions/${idIntervention}/terminer`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json"
        }
      }
    );
  } catch {
    throw new Error(
      "Impossible de joindre le serveur FixTrack."
    );
  }

  if (response.status === 401) {
    throw new Error("Session invalide ou expirée.");
  }

  if (response.status === 403) {
    throw new Error(
      "Vous n'êtes pas autorisé à terminer cette intervention."
    );
  }

  if (response.status === 404) {
    throw new Error("Intervention introuvable.");
  }

  if (response.status === 409) {
    throw new Error(
      "Cette intervention ne peut pas être terminée dans son état actuel."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Erreur lors de la clôture (${response.status}).`
    );
  }

  if (response.status === 204) {
    return null;
  }

  const contenu = await response.text();

  if (!contenu) {
    return null;
  }

  try {
    return JSON.parse(contenu);
  } catch {
    return contenu;
  }
}

export async function obtenirIntervention(idIntervention, token) {
  if (!token) {
    throw new Error("Authentification requise.");
  }

  if (!Number.isInteger(idIntervention) || idIntervention <= 0) {
    throw new Error("Identifiant d'intervention invalide.");
  }

  let response;

  try {
    response = await fetch(
      `${API_URL}/api/Interventions/${idIntervention}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`
        }
      }
    );
  } catch {
    throw new Error(
      "Impossible de joindre le serveur FixTrack."
    );
  }

  if (response.status === 401) {
    throw new Error(
      "Votre session est expirée. Reconnectez-vous."
    );
  }

  if (response.status === 403) {
    throw new Error(
      "Vous n'êtes pas autorisé à consulter cette intervention."
    );
  }

  if (response.status === 404) {
    throw new Error("Intervention introuvable.");
  }

  if (!response.ok) {
    throw new Error(
      `Erreur de consultation (${response.status}).`
    );
  }

  return await response.json();
}
