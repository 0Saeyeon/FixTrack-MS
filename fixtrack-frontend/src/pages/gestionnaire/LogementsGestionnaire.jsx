
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import FormulaireGestionnaireModal from "./FormulaireGestionnaireModal";

import {
  chargerRessource,
  consulterLogement,
  creerLogement,
  modifierLogement
} from "../../services/gestionnaireService";

const formulaireInitial = {
  numero: "",
  idImmeuble: "",
  idLocataire: ""
};

export default function LogementsGestionnaire() {
  const { token } = useAuth();

  const [logements, setLogements] = useState([]);
  const [immeubles, setImmeubles] = useState([]);
  const [recherche, setRecherche] = useState("");

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [logementEnModification, setLogementEnModification] =
    useState(null);

  const [formulaire, setFormulaire] = useState(formulaireInitial);
  const [enregistrement, setEnregistrement] = useState(false);
  const [erreurFormulaire, setErreurFormulaire] = useState("");
  const [actualisation, setActualisation] = useState(0);
  const [chargementDetail, setChargementDetail] = useState(false);

  useEffect(() => {
    let actif = true;

    async function charger() {
      setChargement(true);
      setErreur("");

      try {
        const [listeLogements, listeImmeubles] = await Promise.all([
          chargerRessource("logements", token),
          chargerRessource("immeubles", token)
        ]);

        if (actif) {
          setLogements(listeLogements);
          setImmeubles(listeImmeubles);
        }
      } catch (e) {
        if (actif) setErreur(e.message);
      } finally {
        if (actif) setChargement(false);
      }
    }

    if (token) {
      charger();
    } else {
      setChargement(false);
      setErreur("Session non disponible.");
    }

    return () => {
      actif = false;
    };
  }, [token, actualisation]);

 
 

const logementsFiltres = useMemo(() => {
  const terme = recherche.trim().toLowerCase();

  if (!terme) return logements;

  // Recherche par ID exact avec # : #1, #2, #4...
  const rechercheId = terme.match(/^#(\d+)$/);

  if (rechercheId) {
    const idRecherche = Number(rechercheId[1]);

    return logements.filter(
      (logement) =>
        Number(logement.idLogement) === idRecherche
    );
  }

  // Recherche par numéro de logement exact : 103, 204...
  if (/^\d+$/.test(terme)) {
    return logements.filter(
      (logement) =>
        String(logement.numero ?? "").toLowerCase() === terme
    );
  }

  // Recherche textuelle par numéro, immeuble,
  // ville ou locataire.
  return logements.filter((logement) => {
    const champs = [
      logement.numero,
      logement.adresseImmeuble,
      logement.villeImmeuble,
      logement.nomLocataire,
      logement.prenomLocataire,
      [
        logement.prenomLocataire,
        logement.nomLocataire
      ].filter(Boolean).join(" ")
    ];

    return champs.some((valeur) =>
      String(valeur ?? "")
        .toLowerCase()
        .includes(terme)
    );
  });
}, [logements, recherche]);



  function ouvrirAjout() {
    if (chargementDetail || enregistrement || formulaireOuvert) return;
    setErreurFormulaire("");
    setLogementEnModification(null);
    setFormulaire(formulaireInitial);
    setErreur("");
    setSucces("");
    setFormulaireOuvert(true);
  }

  async function ouvrirModification(id) {
    if (chargementDetail || enregistrement || formulaireOuvert) return;
    setErreurFormulaire("");
    setErreur("");
    setSucces("");
    setChargementDetail(true);

    try {
      const logement = await consulterLogement(id, token);

      setLogementEnModification(logement.idLogement);
      setFormulaire({
        numero: logement.numero ?? "",
        idImmeuble: String(logement.idImmeuble ?? ""),
        idLocataire: String(logement.idLocataire ?? "")
      });

      setFormulaireOuvert(true);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargementDetail(false);
    }
  }

  function fermerFormulaire() {
    if (enregistrement) return;

    setErreurFormulaire("");
    setFormulaireOuvert(false);
    setLogementEnModification(null);
    setFormulaire(formulaireInitial);
  }

  function changerChamp(e) {
    const { name, value } = e.target;
    setErreurFormulaire("");

    setFormulaire((precedent) => ({
      ...precedent,
      [name]: value
    }));
  }

  async function enregistrer(e) {
    e.preventDefault();
    if (enregistrement) return;

    const numero = formulaire.numero.trim();
    const idImmeuble = Number(formulaire.idImmeuble);
    const idLocataire = formulaire.idLocataire.trim()
      ? Number(formulaire.idLocataire)
      : null;

    if (!numero || numero.length > 20) {
      setErreurFormulaire("Le numéro doit contenir entre 1 et 20 caractères.");
      return;
    }

    if (!Number.isInteger(idImmeuble) || idImmeuble <= 0) {
      setErreurFormulaire("Sélectionne un immeuble valide.");
      return;
    }

    if (
      idLocataire !== null &&
      (!Number.isInteger(idLocataire) || idLocataire <= 0)
    ) {
      setErreurFormulaire("L'identifiant du locataire est invalide.");
      return;
    }

    const donnees = {
      numero,
      idImmeuble,
      idLocataire
    };

    setEnregistrement(true);
    setErreurFormulaire("");
    setSucces("");

    try {
      if (logementEnModification !== null) {
        await modifierLogement(logementEnModification, donnees, token);
        setSucces("Logement modifié avec succès.");
      } else {
        await creerLogement(donnees, token);
        setSucces("Logement créé avec succès.");
      }

      setFormulaireOuvert(false);
      setLogementEnModification(null);
      setFormulaire(formulaireInitial);
      setActualisation((n) => n + 1);
    } catch (e) {
      setErreurFormulaire(e.message);
    } finally {
      setEnregistrement(false);
    }
  }

  return (
    <section className="gestionnaire-section">
      <div className="gestionnaire-introduction">
        <span className="gestionnaire-sur-titre">
          GESTION IMMOBILIÈRE
        </span>

        <h2>Gestion des logements</h2>

        <p>
          Consultez, ajoutez et modifiez les logements
          enregistrés dans FixTrack M&S.
        </p>
      </div>

      <div className="gestionnaire-panneau">
        <div className="gestionnaire-barre">
          <input
            type="search"
            placeholder="Rechercher un numéro, #ID, immeuble, ville ou locataire..."
            aria-label="Rechercher un logement"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />

          <button
            type="button"
            onClick={() => setActualisation((n) => n + 1)}
          >
            Actualiser
          </button>

          <button
            type="button"
            className="gestionnaire-btn-principal"
            onClick={ouvrirAjout}
            disabled={chargement || chargementDetail || enregistrement || immeubles.length === 0}
          >
            + Ajouter un logement
          </button>
        </div>

        {erreur && (
          <p className="gestionnaire-erreur" role="alert">
            {erreur}
          </p>
        )}

        {succes && (
          <p className="gestionnaire-succes" role="status">
            {succes}
          </p>
        )}

        {chargement ? (
          <p>Chargement des logements...</p>
        ) : logementsFiltres.length === 0 ? (
          <p>Aucun logement trouvé.</p>
        ) : (
          <>
            <p className="gestionnaire-compteur">
              {logementsFiltres.length} logement(s)
            </p>

            <div className="gestionnaire-table-scroll">
              <table className="gestionnaire-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Numéro</th>
                    <th>Immeuble</th>
                    <th>Ville</th>
                    <th>Locataire</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {logementsFiltres.map((logement) => (
                    <tr key={logement.idLogement}>
                      <td>#{logement.idLogement}</td>
                      <td>{logement.numero}</td>
                      <td>{logement.adresseImmeuble}</td>
                      <td>{logement.villeImmeuble}</td>
                      <td>
                        {[
                          logement.prenomLocataire,
                          logement.nomLocataire
                        ].filter(Boolean).join(" ") || "Non attribué"}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="gestionnaire-btn-secondaire"
                          disabled={chargementDetail}
                          onClick={() =>
                            ouvrirModification(logement.idLogement)
                          }
                        >
                          Modifier
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {formulaireOuvert && (
        <FormulaireGestionnaireModal
          titre={logementEnModification !== null
            ? "Modifier le logement"
            : "Ajouter un logement"}
          enregistrement={enregistrement}
          onFermer={fermerFormulaire}
        >
            <form onSubmit={enregistrer}>
              <div className="gestionnaire-champ">
                <label htmlFor="logement-numero">
                  Numéro du logement *
                </label>

                <input
                  id="logement-numero"
                  name="numero"
                  type="text"
                  maxLength={20}
                  required
                  autoFocus
                  placeholder="Ex. 101 ou A-202"
                  value={formulaire.numero}
                  onChange={changerChamp}
                  disabled={enregistrement}
                />
              </div>

              <div className="gestionnaire-champ">
                <label htmlFor="logement-immeuble">
                  Immeuble *
                </label>

                <select
                  id="logement-immeuble"
                  name="idImmeuble"
                  required
                  value={formulaire.idImmeuble}
                  onChange={changerChamp}
                  disabled={enregistrement}
                >
                  <option value="">
                    Sélectionner un immeuble
                  </option>

                  {immeubles.map((immeuble) => (
                    <option
                      key={immeuble.idImmeuble}
                      value={immeuble.idImmeuble}
                    >
                      {immeuble.adresse} — {immeuble.ville}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gestionnaire-champ">
                <label htmlFor="logement-locataire">
                  ID du locataire (facultatif)
                </label>

                <input
                  id="logement-locataire"
                  name="idLocataire"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Laisser vide si non attribué"
                  value={formulaire.idLocataire}
                  onChange={changerChamp}
                  disabled={enregistrement}
                />

                <small>
                  Le compte doit exister et posséder le rôle Locataire.
                </small>
              </div>

              {erreurFormulaire && (
                <p className="gestionnaire-erreur" role="alert">
                  {erreurFormulaire}
                </p>
              )}

              <div className="gestionnaire-modal-actions">
                <button
                  type="button"
                  onClick={fermerFormulaire}
                  disabled={enregistrement}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="gestionnaire-btn-principal"
                  disabled={enregistrement}
                >
                  {enregistrement
                    ? "Enregistrement..."
                    : logementEnModification !== null
                      ? "Enregistrer les modifications"
                      : "Créer le logement"}
                </button>
              </div>
            </form>
        </FormulaireGestionnaireModal>
      )}
    </section>
  );
}
