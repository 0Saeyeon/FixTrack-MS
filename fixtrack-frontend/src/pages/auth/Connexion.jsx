
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./Connexion.css";

function Connexion() {
  const [courriel, setCourriel] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [afficherMotDePasse, setAfficherMotDePasse] =
    useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const { seConnecter } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    if (chargement) return;

    setErreur("");
    setChargement(true);

    try {
      const utilisateurConnecte = await seConnecter(
        courriel.trim(),
        motDePasse
      );

      const routesParRole = {
        Administrateur: "/administrateur",
        Gestionnaire: "/gestionnaire",
        Technicien: "/technicien",
        Locataire: "/locataire",
      };

      const destination =
        routesParRole[utilisateurConnecte.role];

      if (!destination) {
        throw new Error(
          "Le rôle de cet utilisateur n'est pas reconnu."
        );
      }

      navigate(destination, { replace: true });
    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : "Une erreur inattendue est survenue."
      );
    } finally {
      setChargement(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-overlay" />

      <div className="login-container">
        {/* SECTION GAUCHE : PRÉSENTATION */}
        <section className="login-brand">
          <div className="brand-logo">
            <img
              src="/logo-fixtrack.png"
              alt="Logo FixTrack M&S"
              className="brand-icon"
            />

            <span>
              FixTrack <strong>M&S</strong>
            </span>
          </div>

          <div className="brand-content">
            <span className="brand-label">
              GESTION IMMOBILIÈRE INTELLIGENTE
            </span>

            <h1>
              La maintenance
              <br />
              simplifiée.
            </h1>

            <p>
              Une plateforme moderne pour gérer vos
              immeubles, suivre les demandes et
              coordonner les interventions.
            </p>
          </div>

          <div className="brand-footer">
            © 2026 FixTrack M&S
          </div>
        </section>

        {/* SECTION DROITE : CONNEXION */}
        <section className="login-panel">
          <div className="login-card">
            <div className="login-card-header">
              <span className="login-welcome">
                BIENVENUE
              </span>

              <h2>Connectez-vous</h2>

              <p>
                Accédez à votre espace de gestion
                FixTrack M&S.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* ADRESSE COURRIEL */}
              <div className="form-group">
                <label htmlFor="courriel">
                  Adresse courriel
                </label>

                <input
                  id="courriel"
                  type="email"
                  autoComplete="username"
                  placeholder="nom@exemple.com"
                  value={courriel}
                  onChange={(e) =>
                    setCourriel(e.target.value)
                  }
                  maxLength={255}
                  required
                  disabled={chargement}
                />
              </div>

              {/* MOT DE PASSE */}
              <div className="form-group">
                <label htmlFor="motDePasse">
                  Mot de passe
                </label>

                <div className="password-field">
                  <input
                    id="motDePasse"
                    type={
                      afficherMotDePasse
                        ? "text"
                        : "password"
                    }
                    autoComplete="current-password"
                    placeholder="Votre mot de passe"
                    value={motDePasse}
                    onChange={(e) =>
                      setMotDePasse(e.target.value)
                    }
                    required
                    disabled={chargement}
                  />
                </div>
              </div>

              {/* AFFICHER LE MOT DE PASSE */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                  marginBottom: "20px",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    cursor: "pointer",
                    fontSize: "13px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={afficherMotDePasse}
                    onChange={(e) =>
                      setAfficherMotDePasse(e.target.checked)
                    }
                    disabled={chargement}
                  />

                  Afficher le mot de passe
                </label>

                <Link
                  to="/mot-de-passe-oublie"
                  style={{
                    color: "#2563eb",
                    fontSize: "13px",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  Mot de passe oublié ?
                </Link>
              </div>

              {/* MESSAGE D'ERREUR */}
              {erreur && (
                <p
                  className="login-error"
                  role="alert"
                >
                  {erreur}
                </p>
              )}

              {/* BOUTON DE CONNEXION */}
              <button
                type="submit"
                className="login-submit"
                disabled={chargement}
              >
                {chargement
                  ? "Connexion en cours..."
                  : "Se connecter"}

                {!chargement && (
                  <span aria-hidden="true">→</span>
                )}
              </button>
            </form>

            <div className="login-card-footer">
              <span>
                Votre espace de maintenance immobilière
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Connexion;
