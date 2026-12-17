
import API_URL from "./api";

const ROUTES = {
  demandes: "/api/DemandesMaintenance",
  categories: "/api/CategoriesProbleme"
};

async function requeteLocataire(chemin, token, options = {}) {
  if (!token) {
    throw new Error(
      "Vous devez vous connecter pour continuer."
    );
  }

  const reponse = await fetch(`${API_URL}${chemin}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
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
      // Réponse sans JSON.
    }

    if (reponse.status === 401) {
      throw new Error(
        "Votre session a expiré. Veuillez vous reconnecter."
      );
    }

    if (reponse.status === 403) {
      throw new Error(
        "Vous n'êtes pas autorisé à effectuer cette opération."
      );
    }

    throw new Error(message);
  }

  if (reponse.status === 204) return null;

  const texte = await reponse.text();

  return texte ? JSON.parse(texte) : null;
}

function validerIdentifiant(id) {
  const identifiant = Number(id);

  if (!Number.isInteger(identifiant) || identifiant <= 0) {
    throw new Error("Identifiant invalide.");
  }

  return identifiant;
}

export async function chargerMesDemandes(token) {
  const resultat = await requeteLocataire(
    `${ROUTES.demandes}/mes-demandes`,
    token
  );

  if (!Array.isArray(resultat)) {
    throw new Error(
      "Le format des demandes reçu est invalide."
    );
  }

  return resultat;
}

export async function consulterMaDemande(id, token) {
  const identifiant = validerIdentifiant(id);

  return requeteLocataire(
    `${ROUTES.demandes}/${identifiant}`,
    token
  );
}

export async function consulterStatutDemande(id, token) {
  const identifiant = validerIdentifiant(id);

  return requeteLocataire(
    `${ROUTES.demandes}/${identifiant}/statut`,
    token
  );
}

export async function chargerCategoriesProbleme(token) {
  const resultat = await requeteLocataire(
    ROUTES.categories,
    token
  );

  if (!Array.isArray(resultat)) {
    throw new Error(
      "Le format des catégories reçu est invalide."
    );
  }

  return resultat;
}

export async function creerDemandeLocataire(donnees, token) {
  const titre = donnees?.titre?.trim() ?? "";
  const description = donnees?.description?.trim() ?? "";
  const idCategorie = Number(donnees?.idCategorie);

  if (!titre || !description) {
    throw new Error(
      "Le titre et la description sont obligatoires."
    );
  }

  if (!Number.isInteger(idCategorie) || idCategorie <= 0) {
    throw new Error(
      "Veuillez sélectionner une catégorie valide."
    );
  }

  return requeteLocataire(ROUTES.demandes, token, {
    method: "POST",
    body: JSON.stringify({
      titre,
      description,
      idCategorie
    })
  });
}
