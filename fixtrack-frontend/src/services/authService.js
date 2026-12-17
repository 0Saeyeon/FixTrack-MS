
import API_URL from "./api";

export async function connexion(courriel, motDePasse) {
  let response;

  try {
    response = await fetch(`${API_URL}/api/Auth/connexion`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        courriel,
        motDePasse
      })
    });
  } catch {
    throw new Error(
      "Impossible de joindre le serveur. Vérifiez que l'API est démarrée."
    );
  }

  const contentType = response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Courriel ou mot de passe incorrect.");
    }

    if (response.status === 400) {
      throw new Error("Veuillez vérifier les informations saisies.");
    }

    throw new Error(
      data?.message || `Erreur du serveur (${response.status}).`
    );
  }

  return data;
}
