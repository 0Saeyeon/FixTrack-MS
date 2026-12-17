
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

import {
  chargerCategoriesProbleme,
  creerDemandeLocataire
} from "../../services/locataireService";

import {
  ajouterPhotoDemande,
  validerPhoto
} from "../../services/photoService";

import "./EspaceLocataire.css";

export default function NouvelleDemandeLocataire() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [idCategorie, setIdCategorie] = useState("");

  const [categories, setCategories] = useState([]);
  const [chargementCategories, setChargementCategories] =
    useState(true);

  const [photos, setPhotos] = useState([]);
  const [idDemandeCreee, setIdDemandeCreee] = useState(null);
  const [photosEnvoyees, setPhotosEnvoyees] = useState([]);

  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [erreurCategories, setErreurCategories] = useState("");
  const [progression, setProgression] = useState("");

  const [actualisation, setActualisation] = useState(0);

  useEffect(() => {
    let actif = true;

    async function charger() {
      setChargementCategories(true);
      setErreurCategories("");

      try {
        const resultat = await chargerCategoriesProbleme(token);

        if (actif) {
          setCategories(resultat);
        }
      } catch (error) {
        if (actif) {
          setErreurCategories(error.message);
          setCategories([]);
        }
      } finally {
        if (actif) setChargementCategories(false);
      }
    }

    if (token) charger();
    else setChargementCategories(false);

    return () => {
      actif = false;
    };
  }, [token, actualisation]);

  const [apercus, setApercus] = useState([]);

  useEffect(() => {
    const nouveauxApercus = photos.map(fichier => ({
      fichier,
      url: URL.createObjectURL(fichier)
    }));

    setApercus(nouveauxApercus);

    return () => {
      nouveauxApercus.forEach(item =>
        URL.revokeObjectURL(item.url)
      );
    };
  }, [photos]);

  function selectionnerPhotos(e) {
    const fichiers = Array.from(e.target.files || []);

    try {
      fichiers.forEach(validerPhoto);

      setPhotos(anciennes => [
        ...anciennes,
        ...fichiers
      ]);

      setErreur("");
    } catch (error) {
      setErreur(error.message);
    }

    e.target.value = "";
  }

  function retirerPhoto(index) {
    setPhotos(anciennes =>
      anciennes.filter((_, i) => i !== index)
    );
  }

  async function soumettre(e) {
    e.preventDefault();

    if (chargement) return;

    setErreur("");
    setChargement(true);

    let demandeId = idDemandeCreee;

    try {
      if (!demandeId) {
        const categorieValide = categories.some(
          c => c.idCategorie === Number(idCategorie)
        );

        if (!categorieValide) {
          throw new Error(
            "Veuillez sélectionner une catégorie valide."
          );
        }

        setProgression("Création de la demande...");

        const demande = await creerDemandeLocataire(
          { titre, description, idCategorie },
          token
        );

        demandeId = demande.idDemande;

        if (!Number.isInteger(demandeId) || demandeId <= 0) {
          throw new Error(
            "La demande a été envoyée, mais son identifiant est absent de la réponse."
          );
        }

        setIdDemandeCreee(demandeId);
      }

      for (let i = 0; i < photos.length; i++) {
        if (photosEnvoyees.includes(i)) continue;

        setProgression(
          `Envoi de la photo ${i + 1} sur ${photos.length}...`
        );

        await ajouterPhotoDemande(
          demandeId,
          photos[i],
          token
        );

        setPhotosEnvoyees(anciennes =>
          anciennes.includes(i)
            ? anciennes
            : [...anciennes, i]
        );
      }

      navigate("/locataire/mes-demandes", {
        replace: true
      });
    } catch (error) {
      setErreur(error.message);
    } finally {
      setProgression("");
      setChargement(false);
    }
  }

  return (
    <main className="locataire-page">
      <div className="locataire-en-tete">
        <span className="locataire-sur-titre">
          FIXTRACK M&S · MAINTENANCE
        </span>

        <h1>Nouvelle demande</h1>

        <p>
          Décrivez le problème et ajoutez des photos
          pour faciliter son traitement.
        </p>
      </div>

      <section className="locataire-panneau locataire-formulaire">
        <form onSubmit={soumettre}>
          <div className="locataire-champ">
            <label htmlFor="titre">
              Titre de la demande
            </label>

            <input
              id="titre"
              value={titre}
              maxLength={150}
              onChange={e => setTitre(e.target.value)}
              disabled={Boolean(idDemandeCreee) || chargement}
              required
            />
          </div>

          <div className="locataire-champ">
            <label htmlFor="categorie">
              Catégorie du problème
            </label>

            <select
              id="categorie"
              className="locataire-select"
              value={idCategorie}
              onChange={e => setIdCategorie(e.target.value)}
              disabled={
                chargementCategories ||
                chargement ||
                Boolean(idDemandeCreee)
              }
              required
            >
              <option value="">
                Sélectionner une catégorie
              </option>

              {categories.map(categorie => (
                <option
                  key={categorie.idCategorie}
                  value={categorie.idCategorie}
                >
                  {categorie.nomCategorie}
                </option>
              ))}
            </select>

            {erreurCategories && (
              <div>
                <p className="locataire-erreur">
                  {erreurCategories}
                </p>

                <button
                  type="button"
                  className="locataire-bouton-secondaire"
                  onClick={() =>
                    setActualisation(n => n + 1)
                  }
                >
                  Réessayer
                </button>
              </div>
            )}
          </div>

          <div className="locataire-champ">
            <label htmlFor="description">
              Description du problème
            </label>

            <textarea
              id="description"
              rows={6}
              value={description}
              onChange={e => setDescription(e.target.value)}
              disabled={Boolean(idDemandeCreee) || chargement}
              required
            />
          </div>

          <div className="locataire-champ">
            <label htmlFor="photos">
              Photos du problème (facultatif)
            </label>

            <input
              id="photos"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              multiple
              onChange={selectionnerPhotos}
              disabled={chargement || Boolean(idDemandeCreee)}
            />

            <small>
              JPG ou PNG, maximum 5 Mo par photo.
            </small>
          </div>

          {apercus.length > 0 && (
            <div className="locataire-photos-grille">
              {apercus.map((item, index) => (
                <div
                  className="locataire-photo-carte"
                  key={`${item.fichier.name}-${index}`}
                >
                  <img
                    src={item.url}
                    alt={`Aperçu ${index + 1}`}
                  />

                  <small>{item.fichier.name}</small>

                  {photosEnvoyees.includes(index) ? (
                    <span>Envoyée ✓</span>
                  ) : !idDemandeCreee ? (
                    <button
                      type="button"
                      className="locataire-lien"
                      onClick={() => retirerPhoto(index)}
                      disabled={chargement}
                    >
                      Retirer
                    </button>
                  ) : (
                    <span>En attente</span>
                  )}
                </div>
              ))}
            </div>
          )}

          {idDemandeCreee && (
            <p className="locataire-information">
              Demande #{idDemandeCreee} créée.
              Les photos restantes peuvent être envoyées
              sans recréer la demande.
            </p>
          )}

          {progression && (
            <p role="status">{progression}</p>
          )}

          {erreur && (
            <p className="locataire-erreur" role="alert">
              {erreur}
            </p>
          )}

          <div className="locataire-actions">
            <button
              type="submit"
              className="locataire-bouton"
              disabled={
                chargement ||
                (!idDemandeCreee &&
                  (chargementCategories ||
                   categories.length === 0))
              }
            >
              {chargement
                ? "Enregistrement..."
                : idDemandeCreee
                  ? "Réessayer l'envoi des photos"
                  : "Envoyer la demande"}
            </button>

            <button
              type="button"
              className="locataire-bouton-secondaire"
              disabled={chargement}
              onClick={() =>
                navigate("/locataire/mes-demandes")
              }
            >
              {idDemandeCreee
                ? "Voir mes demandes"
                : "Annuler"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
