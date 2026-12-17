
import {
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import { useAuth } from "../../contexts/AuthContext";
import {
  chargerPhotosDemande,
  chargerContenuPhoto
} from "../../services/photoService";

import "./EspaceLocataire.css";

import {
  chargerMesDemandes,
  consulterMaDemande,
  chargerCategoriesProbleme
} from "../../services/locataireService";


function formaterDate(valeur) {
  if (!valeur) return "—";

  const date = new Date(valeur);

  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("fr-CA", {
        dateStyle: "medium",
        timeStyle: "short"
      }).format(date);
}

export default function MesDemandesLocataire() {
  const { token } = useAuth();

  const [demandes, setDemandes] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [selection, setSelection] = useState(null);

  const [photos, setPhotos] = useState([]);
  const [chargementPhotos, setChargementPhotos] =
    useState(false);
  const [categories, setCategories] = useState([]);
  const [erreurPhotos, setErreurPhotos] = useState("");

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [erreurDetails, setErreurDetails] = useState("");
  const [actualisation, setActualisation] = useState(0);

  useEffect(() => {
  let actif = true;

  async function charger() {
    try {
      const resultat = await chargerCategoriesProbleme(token);
      if (actif) setCategories(resultat);
    } catch (error) {
      console.error("Chargement des catégories :", error);
    }
  }

  if (token) charger();

  return () => {
    actif = false;
  };
}, [token]);

  const requeteDetailsRef = useRef(0);
  const urlsPhotosRef = useRef([]);

  function libererPhotos() {
    urlsPhotosRef.current.forEach(url =>
      URL.revokeObjectURL(url)
    );

    urlsPhotosRef.current = [];
  }

  useEffect(() => {
    return () => {
      requeteDetailsRef.current += 1;
      libererPhotos();
    };
  }, []);

  useEffect(() => {
    let actif = true;

    async function charger() {
      setChargement(true);
      setErreur("");

      try {
        const resultat = await chargerMesDemandes(token);

        if (actif) {
          setDemandes(resultat);
        }
      } catch (error) {
        if (actif) {
          setErreur(error.message);
        }
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    if (token) {
      charger();
    } else {
      setChargement(false);
    }

    return () => {
      actif = false;
    };
  }, [token, actualisation]);

  const resultats = useMemo(() => {
    const mot = recherche.trim().toLowerCase();

    if (!mot) return demandes;

    return demandes.filter(demande =>
      [
        demande.idDemande,
        demande.titre,
        demande.description,
        demande.statut,
        demande.priorite
      ].some(valeur =>
        String(valeur ?? "")
          .toLowerCase()
          .includes(mot)
      )
    );
  }, [demandes, recherche]);

  async function afficherDetails(id) {
    const requeteId = ++requeteDetailsRef.current;

    libererPhotos();
    setSelection(null);
    setPhotos([]);
    setErreurDetails("");
    setErreurPhotos("");
    setChargementPhotos(true);

    try {
      const details = await consulterMaDemande(id, token);

      if (requeteId !== requeteDetailsRef.current) return;

      setSelection(details);
    } catch (error) {
      if (requeteId === requeteDetailsRef.current) {
        setErreurDetails(error.message);
        setChargementPhotos(false);
      }
      return;
    }

    try {
      const liste = await chargerPhotosDemande(id, token);

      const resultatsPhotos = [];

      for (const photo of liste) {
        if (requeteId !== requeteDetailsRef.current) return;

        try {
          const contenu = await chargerContenuPhoto(
            photo.idPhoto,
            token
          );

          if (requeteId !== requeteDetailsRef.current) {
            return;
          }

          const url = URL.createObjectURL(contenu);
          urlsPhotosRef.current.push(url);

          resultatsPhotos.push({
            idPhoto: photo.idPhoto,
            url
          });

          setPhotos([...resultatsPhotos]);
        } catch (error) {
          if (requeteId !== requeteDetailsRef.current) return;

          setErreurPhotos(
            "Certaines photos n'ont pas pu être chargées : " +
            error.message
          );
        }
      }
    } catch (error) {
      if (requeteId === requeteDetailsRef.current) {
        setErreurPhotos(error.message);
      }
    } finally {
      if (requeteId === requeteDetailsRef.current) {
        setChargementPhotos(false);
      }
    }
  }

  function fermerDetails() {
    requeteDetailsRef.current += 1;
    libererPhotos();

    setSelection(null);
    setPhotos([]);
    setErreurPhotos("");
    setErreurDetails("");
    setChargementPhotos(false);
  }

  return (
    <main className="locataire-page">
      <div className="locataire-en-tete">
        <span className="locataire-sur-titre">
          SUIVI DE MAINTENANCE
        </span>

        <h1>Mes demandes</h1>

        <p>
          Consultez vos demandes et les photos
          associées à chaque signalement.
        </p>
      </div>

      <section className="locataire-panneau">
        <div className="locataire-barre">
          <input
            type="search"
            placeholder="Rechercher une demande..."
            aria-label="Rechercher une demande"
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
          />

          <button
            type="button"
            className="locataire-bouton-secondaire"
            onClick={() =>
              setActualisation(n => n + 1)
            }
          >
            Actualiser
          </button>
        </div>

        {chargement ? (
          <p>Chargement des demandes...</p>
        ) : erreur ? (
          <p className="locataire-erreur" role="alert">
            {erreur}
          </p>
        ) : resultats.length === 0 ? (
          <p>Aucune demande trouvée.</p>
        ) : (
          <div className="locataire-table-scroll">
            <table className="locataire-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Titre</th>
                  <th>Priorité</th>
                  <th>Statut</th>
                  <th>Création</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {resultats.map(demande => (
                  <tr key={demande.idDemande}>
                    <td>#{demande.idDemande}</td>
                    <td>{demande.titre}</td>
                    <td>{demande.priorite}</td>
                    <td>
                      <span className="locataire-badge">
                        {demande.statut}
                      </span>
                    </td>
                    <td>
                      {formaterDate(demande.dateCreation)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="locataire-lien"
                        onClick={() =>
                          afficherDetails(demande.idDemande)
                        }
                      >
                        Voir les détails
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {erreurDetails && (
        <p className="locataire-erreur" role="alert">
          {erreurDetails}
        </p>
      )}

      {selection && (
        <section className="locataire-panneau">
          <div className="locataire-details-titre">
            <h2>Demande #{selection.idDemande}</h2>

            <button
              type="button"
              className="locataire-bouton-secondaire"
              onClick={fermerDetails}
            >
              Fermer
            </button>
          </div>

          <p>
            <strong>Titre :</strong> {selection.titre}
          </p>

          <p>
            <strong>Description :</strong>{" "}
            {selection.description}
          </p>

          <p>
            <strong>Statut :</strong> {selection.statut}
          </p>

          <p>
            <strong>Priorité :</strong> {selection.priorite}
          </p>

          <p>
  <strong>Catégorie :</strong>{" "}
  {categories.find(
    categorie => categorie.idCategorie === selection.idCategorie
  )?.nomCategorie ?? `Catégorie #${selection.idCategorie}`}
</p>

          <p>
            <strong>Date de création :</strong>{" "}
            {formaterDate(selection.dateCreation)}
          </p>

          <h3>Photos de la demande</h3>

          {chargementPhotos ? (
            <p>Chargement des photos...</p>
          ) : photos.length === 0 && !erreurPhotos ? (
            <p>Aucune photo associée à cette demande.</p>
          ) : null}

          {erreurPhotos && (
            <p className="locataire-erreur" role="alert">
              {erreurPhotos}
            </p>
          )}

          {photos.length > 0 && (
            <div className="locataire-photos-grille">
              {photos.map(photo => (
                <div
                  className="locataire-photo-carte"
                  key={photo.idPhoto}
                >
                  <a
                    href={photo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ouvrir la photo ${photo.idPhoto}`}
                  >
                    <img
                      src={photo.url}
                      alt={`Photo ${photo.idPhoto} de la demande`}
                    />
                  </a>

                  <small>
                    Photo #{photo.idPhoto}
                  </small>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
