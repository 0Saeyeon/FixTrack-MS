
import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";

import {
  creerGestionnaireAdmin,
  creerTechnicienAdmin
} from "../../services/administrateurService";

import "./EspaceAdministrateur.css";

const formulaireInitial = {
  nom: "",
  prenom: "",
  courriel: "",
  motDePasse: ""
};

export default function CreationComptesAdministrateur() {
  const { token } = useAuth();

  const [role, setRole] = useState("Gestionnaire");
  const [formulaire, setFormulaire] = useState(formulaireInitial);
  const [afficherMotDePasse, setAfficherMotDePasse] = useState(false);

  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState(null);

  function modifier(champ, valeur) {
    setFormulaire(ancien => ({
      ...ancien,
      [champ]: valeur
    }));
  }

  async function soumettre(e) {
    e.preventDefault();

    if (chargement) return;

    setErreur("");
    setSucces(null);

    const donnees = {
      nom: formulaire.nom.trim(),
      prenom: formulaire.prenom.trim(),
      courriel: formulaire.courriel.trim(),
      motDePasse: formulaire.motDePasse
    };

    if (
      !donnees.nom ||
      !donnees.prenom ||
      !donnees.courriel ||
      !donnees.motDePasse
    ) {
      setErreur("Tous les champs sont obligatoires.");
      return;
    }

    if (donnees.motDePasse.length < 12) {
      setErreur("Le mot de passe doit contenir au moins 12 caractères.");
      return;
    }

    setChargement(true);

    try {
      const resultat = role === "Gestionnaire"
        ? await creerGestionnaireAdmin(donnees, token)
        : await creerTechnicienAdmin(donnees, token);

      setSucces(resultat);
      setFormulaire(formulaireInitial);
    } catch (error) {
      setErreur(error.message);
    } finally {
      setChargement(false);
    }
  }

  return (
    <main className="admin-page">
      <div className="admin-titre-ligne">
        <div>
          <span className="admin-surtitre">ADMINISTRATION DES ACCÈS</span>
          <h1>Créer un compte</h1>
          <p>Ajoutez un gestionnaire ou un technicien.</p>
        </div>
      </div>

      <section className="admin-carte admin-formulaire-carte">
        <form onSubmit={soumettre} className="admin-formulaire">
          <label>
            Type de compte
            <select
              value={role}
              onChange={e => {
                setRole(e.target.value);
                setErreur("");
                setSucces(null);
              }}
              disabled={chargement}
            >
              <option value="Gestionnaire">Gestionnaire</option>
              <option value="Technicien">Technicien</option>
            </select>
          </label>

          <div className="admin-champs-deux">
            <label>
              Nom
              <input
                value={formulaire.nom}
                onChange={e => modifier("nom", e.target.value)}
                maxLength={100}
                autoComplete="off"
                required
                disabled={chargement}
              />
            </label>

            <label>
              Prénom
              <input
                value={formulaire.prenom}
                onChange={e => modifier("prenom", e.target.value)}
                maxLength={100}
                autoComplete="off"
                required
                disabled={chargement}
              />
            </label>
          </div>

          <label>
            Adresse courriel
            <input
              type="email"
              value={formulaire.courriel}
              onChange={e => modifier("courriel", e.target.value)}
              maxLength={255}
              autoComplete="off"
              required
              disabled={chargement}
            />
          </label>

          <label>
            Mot de passe
            <div className="admin-motdepasse">
              <input
                type={afficherMotDePasse ? "text" : "password"}
                value={formulaire.motDePasse}
                onChange={e => modifier("motDePasse", e.target.value)}
                minLength={12}
                autoComplete="new-password"
                required
                disabled={chargement}
              />

              <button
                type="button"
                className="admin-bouton-secondaire"
                onClick={() => setAfficherMotDePasse(v => !v)}
              >
                {afficherMotDePasse ? "Masquer" : "Afficher"}
              </button>
            </div>
            <small>Minimum 12 caractères.</small>
          </label>

          {erreur && (
            <p className="admin-erreur" role="alert">{erreur}</p>
          )}

          {succes && (
            <div className="admin-succes" role="status">
              <strong>{succes.message}</strong>
              <p>
                Compte #{succes.idUtilisateur} —{" "}
                {succes.prenom} {succes.nom}
              </p>
              <p>{succes.courriel} · {succes.role}</p>
            </div>
          )}

          <button
            type="submit"
            className="admin-bouton"
            disabled={chargement}
          >
            {chargement
              ? "Création en cours..."
              : `Créer le compte ${role}`}
          </button>
        </form>
      </section>
    </main>
  );
}
