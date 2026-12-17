
import { useState } from "react";
import { Link } from "react-router-dom";

const API_URL =
  import.meta.env.VITE_API_URL || "https://localhost:7022";

export default function MotDePasseOublie() {
  const [courriel, setCourriel] = useState("");
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  async function envoyerDemande(e) {
    e.preventDefault();

    if (chargement) return;

    setErreur("");
    setMessage("");
    setChargement(true);

    try {
      const response = await fetch(
        `${API_URL}/api/Auth/mot-de-passe-oublie`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            courriel: courriel.trim(),
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error(
            "Trop de demandes. Veuillez réessayer dans quelques minutes."
          );
        }

        throw new Error(
          data.message ||
            "Impossible de traiter votre demande pour le moment."
        );
      }

      setMessage(
        data.message ||
          "Si un compte correspond à cette adresse, un courriel de réinitialisation sera envoyé."
      );

      setCourriel("");
    } catch (error) {
      setErreur(
        error instanceof TypeError
          ? "Impossible de contacter le serveur. Veuillez réessayer."
          : error.message
      );
    } finally {
      setChargement(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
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
          borderRadius: "16px",
          padding: "36px",
          boxShadow: "0 12px 35px rgba(15,23,42,0.10)",
        }}
      >
        <h1
          style={{
            margin: "0 0 8px",
            color: "#0f172a",
            fontSize: "28px",
          }}
        >
          FixTrack M&S
        </h1>

        <h2
          style={{
            fontSize: "20px",
            color: "#334155",
            marginBottom: "12px",
          }}
        >
          Mot de passe oublié
        </h2>

        <p style={{ color: "#64748b", lineHeight: 1.6 }}>
          Entrez votre adresse courriel pour recevoir un lien
          de réinitialisation valable pendant 15 minutes.
        </p>

        <form onSubmit={envoyerDemande}>
          <label
            htmlFor="courriel"
            style={{
              display: "block",
              fontWeight: 600,
              marginBottom: "8px",
            }}
          >
            Adresse courriel
          </label>

          <input
            id="courriel"
            type="email"
            value={courriel}
            onChange={(e) => setCourriel(e.target.value)}
            placeholder="exemple@courriel.com"
            autoComplete="email"
            maxLength={255}
            required
            disabled={chargement}
            style={{
              width: "100%",
              padding: "13px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              boxSizing: "border-box",
              fontSize: "15px",
            }}
          />

          {erreur && (
            <p role="alert" style={{ color: "#b91c1c" }}>
              {erreur}
            </p>
          )}

          {message && (
            <p
              role="status"
              style={{
                color: "#166534",
                background: "#f0fdf4",
                padding: "12px",
                borderRadius: "8px",
                lineHeight: 1.5,
              }}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={chargement}
            style={{
              width: "100%",
              marginTop: "20px",
              padding: "14px",
              background: chargement ? "#64748b" : "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "15px",
              fontWeight: 600,
              cursor: chargement ? "wait" : "pointer",
            }}
          >
            {chargement
              ? "Envoi en cours..."
              : "Envoyer le lien de réinitialisation"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "24px" }}>
          <Link to="/connexion" style={{ color: "#2563eb" }}>
            Retour à la connexion
          </Link>
        </div>
      </section>
    </main>
  );
}
