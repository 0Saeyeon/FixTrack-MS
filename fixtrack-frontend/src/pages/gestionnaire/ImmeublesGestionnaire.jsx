
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import FormulaireGestionnaireModal from "./FormulaireGestionnaireModal";

import {
  chargerRessource,
  creerImmeuble,
  modifierImmeuble,
  consulterImmeuble
} from "../../services/gestionnaireService";

const formulaireInitial = {
  adresse: "",
  ville: ""
};

export default function ImmeublesGestionnaire() {
  const { token } = useAuth();

  const [immeubles, setImmeubles] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [immeubleEnModification, setImmeubleEnModification] =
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
        const resultat = await chargerRessource(
          "immeubles",
          token
        );

        if (actif) {
          setImmeubles(resultat);
        }
      } catch (e) {
        if (actif) {
          setErreur(e.message);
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
      setErreur("Session non disponible.");
    }

    return () => {
      actif = false;
    };
  }, [token, actualisation]);

  
const immeublesFiltres = useMemo(() => {
  const terme = recherche.trim().toLowerCase();

  if (!terme) return immeubles;

  // Recherche par identifiant : 2, 3, #2, #3...
  const rechercheId = terme.match(/^#?(\d+)$/);

  if (rechercheId) {
    const idRecherche = Number(rechercheId[1]);

    return immeubles.filter(
      (immeuble) => Number(immeuble.idImmeuble) === idRecherche
    );
  }

  // Recherche par adresse ou ville
  return immeubles.filter((immeuble) =>
    [immeuble.adresse, immeuble.ville].some((valeur) =>
      String(valeur ?? "").toLowerCase().includes(terme)
    )
  );
}, [immeubles, recherche]);

  function ouvrirAjout() {
    if (chargementDetail || enregistrement || formulaireOuvert) return;
    setErreurFormulaire("");
    setImmeubleEnModification(null);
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
      const immeuble = await consulterImmeuble(id, token);

      setImmeubleEnModification(immeuble.idImmeuble);

      setFormulaire({
        adresse: immeuble.adresse ?? "",
        ville: immeuble.ville ?? ""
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
    setImmeubleEnModification(null);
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

    const adresse = formulaire.adresse.trim();
    const ville = formulaire.ville.trim();

    if (!adresse || !ville) {
      setErreurFormulaire("L'adresse et la ville sont obligatoires.");
      return;
    }

    setEnregistrement(true);
    setErreurFormulaire("");
    setSucces("");

    try {
      if (immeubleEnModification !== null) {
        await modifierImmeuble(
          immeubleEnModification,
          { adresse, ville },
          token
        );

        setSucces("Immeuble modifié avec succès.");
      } else {
        await creerImmeuble(
          { adresse, ville },
          token
        );

        setSucces("Immeuble créé avec succès.");
      }

      setFormulaireOuvert(false);
      setImmeubleEnModification(null);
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

        <h2>Gestion des immeubles</h2>

        <p>
          Consultez, ajoutez et modifiez les immeubles
          enregistrés dans FixTrack M&S.
        </p>
      </div>

      <div className="gestionnaire-panneau">
        <div className="gestionnaire-barre">
          <input
            type="search"
            placeholder="Rechercher une adresse, une ville ou un ID..."
            aria-label="Rechercher un immeuble"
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
            disabled={chargement || chargementDetail || enregistrement}
          >
            + Ajouter un immeuble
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
          <p>Chargement des immeubles...</p>
        ) : immeublesFiltres.length === 0 ? (
          <p>Aucun immeuble trouvé.</p>
        ) : (
          <>
            <p className="gestionnaire-compteur">
              {immeublesFiltres.length} immeuble(s)
            </p>

            <div className="gestionnaire-table-scroll">
              <table className="gestionnaire-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Adresse</th>
                    <th>Ville</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {immeublesFiltres.map((immeuble) => (
                    <tr key={immeuble.idImmeuble}>
                      <td>#{immeuble.idImmeuble}</td>
                      <td>{immeuble.adresse}</td>
                      <td>{immeuble.ville}</td>
                      <td>
                        <button
                          type="button"
                          className="gestionnaire-btn-secondaire"
                          disabled={chargementDetail}
                          onClick={() =>
                            ouvrirModification(
                              immeuble.idImmeuble
                            )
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
          titre={immeubleEnModification !== null
            ? "Modifier l'immeuble"
            : "Ajouter un immeuble"}
          enregistrement={enregistrement}
          onFermer={fermerFormulaire}
        >
            <form onSubmit={enregistrer}>
              <div className="gestionnaire-champ">
                <label htmlFor="immeuble-adresse">
                  Adresse *
                </label>

                <input
                  id="immeuble-adresse"
                  name="adresse"
                  type="text"
                  value={formulaire.adresse}
                  onChange={changerChamp}
                  disabled={enregistrement}
                  required
                  autoFocus
                  placeholder="Ex. 1250 rue Principale"
                />
              </div>

              <div className="gestionnaire-champ">
                <label htmlFor="immeuble-ville">
                  Ville *
                </label>

                <input
                  id="immeuble-ville"
                  name="ville"
                  type="text"
                  value={formulaire.ville}
                  onChange={changerChamp}
                  disabled={enregistrement}
                  required
                  placeholder="Ex. Montréal"
                />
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
                    : immeubleEnModification !== null
                      ? "Enregistrer les modifications"
                      : "Créer l'immeuble"}
                </button>
              </div>
            </form>
        </FormulaireGestionnaireModal>
      )}
    </section>
  );
}
