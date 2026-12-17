
import API_URL from "./api";

export async function obtenirDetailsDemandeTechnicien(
  idDemande,
  token
) {
  if (!token) {
    throw new Error("Utilisateur non authentifié.");
  }

  if (!Number.isInteger(Number(idDemande)) ||
      Number(idDemande) <= 0) {
    throw new Error("Identifiant de demande invalide.");
  }

  const response = await fetch(
    `${API_URL}/api/DemandesMaintenance/${idDemande}/details-technicien`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
      }
    }
  );

  if (response.status === 401) {
    throw new Error("Votre session a expiré. Veuillez vous reconnecter.");
  }

  if (response.status === 403) {
    throw new Error("Vous n'êtes pas autorisé à consulter cette demande.");
  }

  if (response.status === 404) {
    throw new Error("Demande introuvable ou non assignée.");
  }

  if (!response.ok) {
    throw new Error("Impossible de récupérer les détails de la demande.");
  }

  return await response.json();
}
