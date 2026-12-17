
import API_URL from "./api";

async function traiterReponse(response) {
  let donnees = null;

  try {
    donnees = await response.json();
  } catch {
    // Réponse sans corps JSON.
  }

  if (!response.ok) {
    const messages = {
      400: "Données du rapport invalides.",
      401: "Votre session a expiré.",
      403: "Accès refusé à ce rapport.",
      404: "Rapport introuvable.",
      409: "Un rapport existe déjà ou l'intervention n'est pas terminée."
    };

    throw new Error(
      donnees?.message ||
      messages[response.status] ||
      "Une erreur est survenue."
    );
  }

  return donnees;
}

function headers(token, avecJson = false) {
  if (!token) {
    throw new Error("Utilisateur non authentifié.");
  }

  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
    ...(avecJson && { "Content-Type": "application/json" })
  };
}

export async function creerRapport(
  idIntervention,
  rapport,
  token
) {
  const response = await fetch(
    `${API_URL}/api/RapportsIntervention/interventions/${idIntervention}`,
    {
      method: "POST",
      headers: headers(token, true),
      body: JSON.stringify(rapport)
    }
  );

  return traiterReponse(response);
}

export async function obtenirRapportParIntervention(
  idIntervention,
  token
) {
  const response = await fetch(
    `${API_URL}/api/RapportsIntervention/interventions/${idIntervention}`,
    {
      method: "GET",
      headers: headers(token)
    }
  );

  if (response.status === 404) {
    return null;
  }

  return traiterReponse(response);
}

export async function obtenirRapport(idRapport, token) {
  const response = await fetch(
    `${API_URL}/api/RapportsIntervention/${idRapport}`,
    {
      method: "GET",
      headers: headers(token)
    }
  );

  return traiterReponse(response);
}

export async function modifierRapport(
  idRapport,
  rapport,
  token
) {
  const response = await fetch(
    `${API_URL}/api/RapportsIntervention/${idRapport}`,
    {
      method: "PUT",
      headers: headers(token, true),
      body: JSON.stringify(rapport)
    }
  );

  return traiterReponse(response);
}
