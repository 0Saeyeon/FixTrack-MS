
import API_URL from "./api";

const BASE_URL = `${API_URL}/api/Photos`;

const FORMATS_ACCEPTES = [
  "image/jpeg",
  "image/png"
];

const TAILLE_MAX = 5 * 1024 * 1024;

function verifierToken(token) {
  if (!token) {
    throw new Error(
      "Session absente. Veuillez vous reconnecter."
    );
  }
}

function verifierId(id) {
  const valeur = Number(id);

  if (!Number.isInteger(valeur) || valeur <= 0) {
    throw new Error("Identifiant invalide.");
  }

  return valeur;
}

async function verifierReponse(reponse) {
  if (reponse.ok) return;

  let message = `Erreur HTTP ${reponse.status}`;

  try {
    const erreur = await reponse.json();
    message = erreur.message || erreur.title || message;
  } catch {
    // Réponse sans JSON.
  }

  if (reponse.status === 401) {
    throw new Error(
      "Session expirée. Veuillez vous reconnecter."
    );
  }

  if (reponse.status === 403) {
    throw new Error("Accès non autorisé.");
  }

  throw new Error(message);
}

export function validerPhoto(fichier) {
  if (!fichier) {
    throw new Error("Veuillez sélectionner une photo.");
  }

  if (!FORMATS_ACCEPTES.includes(fichier.type)) {
    throw new Error(
      `${fichier.name} : seuls JPG et PNG sont acceptés.`
    );
  }

  if (fichier.size === 0 || fichier.size > TAILLE_MAX) {
    throw new Error(
      `${fichier.name} : taille autorisée de 1 octet à 5 Mo.`
    );
  }
}

export async function ajouterPhotoDemande(
  idDemande,
  fichier,
  token
) {
  verifierToken(token);
  const id = verifierId(idDemande);
  validerPhoto(fichier);

  const formulaire = new FormData();

  // Correspond à AjoutPhotoDto.Photo dans le backend.
  formulaire.append("Photo", fichier);

  const reponse = await fetch(
    `${BASE_URL}/demandes/${id}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formulaire
    }
  );

  // Ne pas définir Content-Type manuellement :
  // le navigateur ajoute la boundary multipart.
  await verifierReponse(reponse);

  return reponse.json();
}

export async function chargerPhotosDemande(
  idDemande,
  token
) {
  verifierToken(token);
  const id = verifierId(idDemande);

  const reponse = await fetch(
    `${BASE_URL}/demandes/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  await verifierReponse(reponse);

  const resultat = await reponse.json();

  if (!Array.isArray(resultat)) {
    throw new Error("Liste des photos invalide.");
  }

  return resultat;
}

export async function chargerContenuPhoto(
  idPhoto,
  token
) {
  verifierToken(token);
  const id = verifierId(idPhoto);

  const reponse = await fetch(
    `${BASE_URL}/${id}/contenu`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  await verifierReponse(reponse);

  return reponse.blob();
}
