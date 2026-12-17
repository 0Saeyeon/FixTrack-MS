
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL || "https://localhost:7022";

export default function ReinitialiserMotDePasse() {
  const [searchParams] = useSearchParams();

  const jeton = searchParams.get("jeton") || "";
  const jetonValide = /^[a-fA-F0-9]{64}$/.test(jeton);

  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [afficherMotDePasse, setAfficherMotDePasse] =
    useState(false);
  const [chargement, setChargement] = useState(false);
  const [termine, setTermine] = useState(false);
  const [erreur, setErreur] = useState("");

  async function reinitialiser(e) {
    e.preventDefault();

    if (chargement || termine) return;

    setErreur("");

    if (!jetonValide) {
      setErreur("Le lien de réinitialisation est invalide.");
      return;
    }

    if (motDePasse.length < 12) {
      setErreur(
        "Le mot de passe doit contenir au moins 12 caractères."
      );
      return;
    }

    if (motDePasse !== confirmation) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }

    setChargement(true);

    try {
      const response = await fetch(
        `${API_URL}/api/Auth/reinitialiser-mot-de-passe`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            jeton,
            nouveauMotDePasse: motDePasse,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 400) {
          throw new Error(
            data.message ||
              "Le lien est invalide ou expiré. Demandez un nouveau lien."
          );
        }

        if (response.status === 429) {
          throw new Error(
            "Trop de tentatives. Veuillez réessayer plus tard."
          );
        }

        throw new Error(
          data.message ||
            "La réinitialisation a échoué. Veuillez réessayer."
        );
      }

      setMotDePasse("");
      setConfirmation("");
      setTermine(true);

      // Retirer le jeton de l'adresse affichée
      // après une réinitialisation réussie.
      window.history.replaceState(
        window.history.state,
        "",
        "/reinitialiser-mot-de-passe"
      );
    } catch (error) {
      setErreur(
        error instanceof TypeError
          ? "Impossible de contacter le serveur."
          : error.message
      );
    } finally {
      setChargement(false);
    }
  }

  const styleChamp = {
    width: "100%",
    padding: "13px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    boxSizing: "border-box",
    fontSize: "15px",
    marginTop: "8px",
    marginBottom: "18px",
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f1f5f9",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "440px",
          background: "#ffffff",
          padding: "36px",
          borderRadius: "16px",
          boxShadow: "0 12px 35px rgba(15,23,42,0.10)",
        }}
      >
        <h1 style={{ color: "#0f172a", fontSize: "28px" }}>
          FixTrack M&S
        </h1>

        <h2 style={{ color: "#334155", fontSize: "20px" }}>
          Réinitialiser le mot de passe
        </h2>

        {termine ? (
          <div role="status">
            <p style={{ color: "#166534", lineHeight: 1.6 }}>
              Votre mot de passe a été réinitialisé avec succès.
              Vous pouvez maintenant vous connecter.
            </p>

            <Link to="/connexion" style={{ color: "#2563eb" }}>
              Aller à la connexion
            </Link>
          </div>
        ) : !jetonValide ? (
          <div>
            <p role="alert" style={{ color: "#b91c1c" }}>
              Ce lien de réinitialisation est invalide.
            </p>

            <Link
              to="/mot-de-passe-oublie"
              style={{ color: "#2563eb" }}
            >
              Demander un nouveau lien
            </Link>
          </div>
        ) : (
          <form onSubmit={reinitialiser}>
            <p style={{ color: "#64748b", lineHeight: 1.6 }}>
              Choisissez un nouveau mot de passe d'au moins
              12 caractères.
            </p>

            <label htmlFor="motDePasse">
              Nouveau mot de passe
            </label>

            <input
              id="motDePasse"
              type={afficherMotDePasse ? "text" : "password"}
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              autoComplete="new-password"
              minLength={12}
              required
              disabled={chargement}
              style={styleChamp}
            />

            <label htmlFor="confirmation">
              Confirmer le nouveau mot de passe
            </label>

            <input
              id="confirmation"
              type={afficherMotDePasse ? "text" : "password"}
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              autoComplete="new-password"
              minLength={12}
              required
              disabled={chargement}
              style={styleChamp}
            />

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "18px",
              }}
            >
              <input
                type="checkbox"
                checked={afficherMotDePasse}
                onChange={(e) =>
                  setAfficherMotDePasse(e.target.checked)
                }
              />
              Afficher les mots de passe
            </label>

            {erreur && (
              <p role="alert" style={{ color: "#b91c1c" }}>
                {erreur}
              </p>
            )}

            <button
              type="submit"
              disabled={chargement}
              style={{
                width: "100%",
                padding: "14px",
                background: chargement ? "#64748b" : "#2563eb",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "15px",
                cursor: chargement ? "wait" : "pointer",
              }}
            >
              {chargement
                ? "Réinitialisation en cours..."
                : "Réinitialiser le mot de passe"}
            </button>

            <div
              style={{
                textAlign: "center",
                marginTop: "22px",
              }}
            >
              <Link
                to="/mot-de-passe-oublie"
                style={{ color: "#2563eb" }}
              >
                Demander un nouveau lien
              </Link>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
