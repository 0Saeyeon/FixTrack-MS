
import API_URL from "./api";

async function requeteAdmin(chemin, token, options = {}) {
  if (!token) {
    throw new Error("Session absente. Veuillez vous reconnecter.");
  }

  const reponse = await fetch(`${API_URL}${chemin}`, {
    ...options,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  if (!reponse.ok) {
    let message = `Erreur HTTP ${reponse.status}`;

    try {
      const erreur = await reponse.json();

      message =
        erreur.message ||
        (erreur.errors
          ? Object.values(erreur.errors).flat().join(" ")
          : null) ||
        erreur.title ||
        message;
    } catch {
      // Réponse sans contenu JSON.
    }

    if (reponse.status === 401) {
      throw new Error(
        "Votre session a expiré. Veuillez vous reconnecter."
      );
    }

    if (reponse.status === 403) {
      throw new Error("Accès réservé aux administrateurs.");
    }

    throw new Error(message);
  }

  if (reponse.status === 204) return null;

  const texte = await reponse.text();
  return texte ? JSON.parse(texte) : null;
}

export async function chargerUtilisateursAdmin(token) {
  const resultat = await requeteAdmin("/api/Utilisateurs", token);

  if (!Array.isArray(resultat)) {
    throw new Error("Format de la liste des utilisateurs invalide.");
  }

  return resultat;
}

export function consulterUtilisateurAdmin(id, token) {
  const identifiant = Number(id);

  if (!Number.isInteger(identifiant) || identifiant <= 0) {
    throw new Error("Identifiant utilisateur invalide.");
  }

  return requeteAdmin(`/api/Utilisateurs/${identifiant}`, token);
}

export function creerGestionnaireAdmin(donnees, token) {
  return requeteAdmin("/api/Utilisateurs/gestionnaires", token, {
    method: "POST",
    body: JSON.stringify(donnees)
  });
}

export function creerTechnicienAdmin(donnees, token) {
  return requeteAdmin("/api/Utilisateurs/techniciens", token, {
    method: "POST",
    body: JSON.stringify(donnees)
  });
}

export async function chargerRolesAdmin(token) {
  const resultat = await requeteAdmin("/api/Roles", token);

  if (!Array.isArray(resultat)) {
    throw new Error("Format de la liste des rôles invalide.");
  }

  return resultat;
}

export async function chargerCategoriesAdmin(token) {
  const resultat = await requeteAdmin(
    "/api/CategoriesProbleme",
    token
  );

  if (!Array.isArray(resultat)) {
    throw new Error("Format de la liste des catégories invalide.");
  }

  return resultat;
}

export async function creerCategorieAdmin(donnees, token) {
  const nomCategorie = donnees.nomCategorie?.trim() || "";
  const description = donnees.description?.trim() || "";

  if (!nomCategorie) {
    throw new Error("Le nom de la catégorie est obligatoire.");
  }

  return requeteAdmin("/api/CategoriesProbleme", token, {
    method: "POST",
    body: JSON.stringify({
      nomCategorie,
      description
    })
  });
}

export function modifierCategorieAdmin(id, donnees, token) {
  const identifiant = Number(id);

  if (!Number.isInteger(identifiant) || identifiant <= 0) {
    throw new Error("Identifiant de catégorie invalide.");
  }

  const nomCategorie = donnees.nomCategorie?.trim() || "";

  if (!nomCategorie) {
    throw new Error("Le nom de la catégorie est obligatoire.");
  }

  return requeteAdmin(
    `/api/CategoriesProbleme/${identifiant}`,
    token,
    {
      method: "PUT",
      body: JSON.stringify({
        nomCategorie,
        description: donnees.description?.trim() || ""
      })
    }
  );
}

export function supprimerCategorieAdmin(id, token) {
  const identifiant = Number(id);

  if (!Number.isInteger(identifiant) || identifiant <= 0) {
    throw new Error("Identifiant de catégorie invalide.");
  }

  return requeteAdmin(
    `/api/CategoriesProbleme/${identifiant}`,
    token,
    {
      method: "DELETE"
    }
  );
}
