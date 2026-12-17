
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import SidebarTechnicien from "../../components/technicien/SidebarTechnicien";

import "./TableauDeBordTechnicien.css";
import "./EspaceTechnicien.css";

function ProfilTechnicien() {
  const {
    utilisateur,
    expirationUtc,
    seDeconnecter
  } = useAuth();

  const navigate = useNavigate();

  function deconnexion() {
    seDeconnecter();
    navigate("/connexion", { replace: true });
  }

  function formaterDate(date) {
    if (!date) return "Non disponible";

    const valeur = new Date(date);

    if (Number.isNaN(valeur.getTime())) {
      return "Date invalide";
    }

    return valeur.toLocaleString("fr-CA", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  return (
    <div className="technicien-layout">
      <SidebarTechnicien />

      <main className="technicien-dashboard">
        <header>
          <h1>Mon profil</h1>
          <button type="button" onClick={deconnexion}>
            Déconnexion
          </button>
        </header>

        <section>
          <p>ESPACE TECHNICIEN</p>
          <h2>Informations personnelles</h2>
          <p>
            Consultez les informations associées
            à votre compte FixTrack M&S.
          </p>

          <div className="technicien-interventions">
            <div className="interventions-heading">
              <h3>Mon compte</h3>
              <span>Profil en lecture seule</span>
            </div>

            <div className="espace-profil-grille">
              <div className="espace-profil-champ">
                <span>Prénom</span>
                <strong>{utilisateur?.prenom || "Non renseigné"}</strong>
              </div>

              <div className="espace-profil-champ">
                <span>Nom</span>
                <strong>{utilisateur?.nom || "Non renseigné"}</strong>
              </div>

              <div className="espace-profil-champ">
                <span>Courriel</span>
                <strong>{utilisateur?.courriel || "Non renseigné"}</strong>
              </div>

              <div className="espace-profil-champ">
                <span>Rôle</span>
                <strong>{utilisateur?.role || "Non renseigné"}</strong>
              </div>

              <div className="espace-profil-champ">
                <span>Identifiant utilisateur</span>
                <strong>
                  {utilisateur?.idUtilisateur ?? "Non disponible"}
                </strong>
              </div>

              <div className="espace-profil-champ">
                <span>Expiration de la session</span>
                <strong>{formaterDate(expirationUtc)}</strong>
              </div>
            </div>

            <p className="espace-note">
              La modification du profil sera disponible
              après vérification des endpoints de gestion
              des utilisateurs.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ProfilTechnicien;
