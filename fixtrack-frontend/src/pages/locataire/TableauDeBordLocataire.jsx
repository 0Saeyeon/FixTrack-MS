
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { chargerMesDemandes } from "../../services/locataireService";
import "./EspaceLocataire.css";

export default function TableauDeBordLocataire() {
  const { token, utilisateur } = useAuth();

  const [demandes, setDemandes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;

    async function charger() {
      setChargement(true);
      setErreur("");

      try {
        const resultat = await chargerMesDemandes(token);
        if (actif) setDemandes(resultat);
      } catch (error) {
        if (actif) setErreur(error.message);
      } finally {
        if (actif) setChargement(false);
      }
    }

    if (token) charger();
    else setChargement(false);

    return () => {
      actif = false;
    };
  }, [token]);

  const statistiques = useMemo(() => ({
    total: demandes.length,
    ouvertes: demandes.filter(d => d.statut === "Ouvert").length,
    enCours: demandes.filter(d => d.statut === "En cours").length,
    resolues: demandes.filter(d =>
      ["Résolu", "Fermé"].includes(d.statut)
    ).length
  }), [demandes]);

  return (
    <main className="locataire-page">
      <div className="locataire-en-tete">
        <span className="locataire-sur-titre">
          FIXTRACK M&S · ESPACE LOCATAIRE
        </span>
        <h1>Bienvenue, {utilisateur?.prenom || "Locataire"}</h1>
        <p>
          Consultez vos demandes de maintenance et suivez
          leur progression en toute simplicité.
        </p>
      </div>

      <div className="locataire-statistiques">
        <article className="locataire-stat">
          <span>Total des demandes</span>
          <strong>{statistiques.total}</strong>
        </article>
        <article className="locataire-stat">
          <span>Ouvertes</span>
          <strong>{statistiques.ouvertes}</strong>
        </article>
        <article className="locataire-stat">
          <span>En cours</span>
          <strong>{statistiques.enCours}</strong>
        </article>
        <article className="locataire-stat">
          <span>Résolues ou fermées</span>
          <strong>{statistiques.resolues}</strong>
        </article>
      </div>

      <section className="locataire-panneau">
        <h2>Gestion de vos demandes</h2>
        <p>
          Signalez un problème dans votre logement ou
          consultez l'évolution de vos demandes.
        </p>

        <div className="locataire-actions">
          <Link
            className="locataire-bouton"
            to="/locataire/nouvelle-demande"
          >
            + Nouvelle demande
          </Link>
          <Link
            className="locataire-bouton-secondaire"
            to="/locataire/mes-demandes"
          >
            Consulter mes demandes
          </Link>
        </div>
      </section>

      {chargement && <p>Chargement des statistiques...</p>}
      {erreur && <p className="locataire-erreur" role="alert">{erreur}</p>}
    </main>
  );
}
