
import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";

import {
  chargerRolesAdmin,
  chargerCategoriesAdmin,
  creerCategorieAdmin,
  modifierCategorieAdmin,
  supprimerCategorieAdmin
} from "../../services/administrateurService";

import "./EspaceAdministrateur.css";

export default function ParametresAdministrateur() {
  const { token } = useAuth();

  const [roles, setRoles] = useState([]);
  const [categories, setCategories] = useState([]);

  const [nomCategorie, setNomCategorie] = useState("");
  const [description, setDescription] = useState("");

  const [categorieEdition, setCategorieEdition] = useState(null);
  const [categorieSuppression, setCategorieSuppression] = useState(null);

  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);

  const [erreurRoles, setErreurRoles] = useState("");
  const [erreurCategories, setErreurCategories] = useState("");
  const [erreurFormulaire, setErreurFormulaire] = useState("");
  const [erreurSuppression, setErreurSuppression] = useState("");
  const [succes, setSucces] = useState("");

  const [actualisation, setActualisation] = useState(0);

  useEffect(() => {
    let actif = true;

    async function charger() {
      setChargement(true);
      setErreurRoles("");
      setErreurCategories("");

      const [resultatRoles, resultatCategories] =
        await Promise.allSettled([
          chargerRolesAdmin(token),
          chargerCategoriesAdmin(token)
        ]);

      if (!actif) return;

      if (resultatRoles.status === "fulfilled") {
        setRoles(resultatRoles.value);
      } else {
        setRoles([]);
        setErreurRoles(resultatRoles.reason.message);
      }

      if (resultatCategories.status === "fulfilled") {
        setCategories(resultatCategories.value);
      } else {
        setCategories([]);
        setErreurCategories(resultatCategories.reason.message);
      }

      setChargement(false);
    }

    if (token) {
      charger();
    } else {
      setErreurRoles("Session absente.");
      setErreurCategories("Session absente.");
      setChargement(false);
    }

    return () => {
      actif = false;
    };
  }, [token, actualisation]);

  function commencerModification(categorie) {
    setCategorieEdition(categorie);
    setNomCategorie(categorie.nomCategorie);
    setDescription(categorie.description || "");
    setErreurFormulaire("");
    setSucces("");
  }

  function annulerModification() {
    setCategorieEdition(null);
    setNomCategorie("");
    setDescription("");
    setErreurFormulaire("");
  }

  async function soumettreCategorie(e) {
    e.preventDefault();

    if (enregistrement) return;

    setErreurFormulaire("");
    setSucces("");

    const nom = nomCategorie.trim();

    if (!nom) {
      setErreurFormulaire("Le nom est obligatoire.");
      return;
    }

    const doublon = categories.some(
      c =>
        c.idCategorie !== categorieEdition?.idCategorie &&
        c.nomCategorie.trim().toLowerCase() ===
          nom.toLowerCase()
    );

    if (doublon) {
      setErreurFormulaire(
        "Une autre catégorie porte déjà ce nom."
      );
      return;
    }

    setEnregistrement(true);

    try {
      if (categorieEdition) {
        await modifierCategorieAdmin(
          categorieEdition.idCategorie,
          { nomCategorie: nom, description },
          token
        );

        setSucces("Catégorie modifiée avec succès.");
      } else {
        await creerCategorieAdmin(
          { nomCategorie: nom, description },
          token
        );

        setSucces("Catégorie créée avec succès.");
      }

      setCategorieEdition(null);
      setNomCategorie("");
      setDescription("");
      setActualisation(n => n + 1);
    } catch (error) {
      setErreurFormulaire(error.message);
    } finally {
      setEnregistrement(false);
    }
  }

  async function confirmerSuppression() {
    if (!categorieSuppression || suppressionEnCours) return;

    setSuppressionEnCours(true);
    setErreurSuppression("");
    setSucces("");

    try {
      await supprimerCategorieAdmin(
        categorieSuppression.idCategorie,
        token
      );

      if (
        categorieEdition?.idCategorie ===
        categorieSuppression.idCategorie
      ) {
        annulerModification();
      }

      setSucces("Catégorie supprimée avec succès.");
      setCategorieSuppression(null);
      setActualisation(n => n + 1);
    } catch (error) {
      setErreurSuppression(error.message);
    } finally {
      setSuppressionEnCours(false);
    }
  }

  return (
    <main className="admin-page">
      <div className="admin-titre-ligne">
        <div>
          <span className="admin-surtitre">
            CONFIGURATION DU SYSTÈME
          </span>
          <h1>Paramètres</h1>
          <p>Gestion des catégories et consultation des rôles.</p>
        </div>

        <button
          type="button"
          className="admin-bouton-secondaire"
          onClick={() => setActualisation(n => n + 1)}
          disabled={chargement}
        >
          Actualiser
        </button>
      </div>

      {succes && (
        <div className="admin-succes" role="status">
          {succes}
        </div>
      )}

      <section className="admin-carte admin-formulaire-carte">
        <span className="admin-surtitre">
          {categorieEdition
            ? "MODIFICATION"
            : "NOUVELLE CATÉGORIE"}
        </span>

        <h2>
          {categorieEdition
            ? `Modifier : ${categorieEdition.nomCategorie}`
            : "Créer une catégorie"}
        </h2>

        <form
          className="admin-formulaire"
          onSubmit={soumettreCategorie}
        >
          <label htmlFor="nomCategorie">
            Nom de la catégorie
            <input
              id="nomCategorie"
              type="text"
              value={nomCategorie}
              onChange={e => setNomCategorie(e.target.value)}
              required
              disabled={enregistrement}
              placeholder="Ex. : Plomberie"
            />
          </label>

          <label htmlFor="descriptionCategorie">
            Description
            <textarea
              id="descriptionCategorie"
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              disabled={enregistrement}
              placeholder="Description de la catégorie..."
            />
          </label>

          {erreurFormulaire && (
            <p className="admin-erreur" role="alert">
              {erreurFormulaire}
            </p>
          )}

          <div className="admin-actions-formulaire">
            <button
              type="submit"
              className="admin-bouton"
              disabled={enregistrement}
            >
              {enregistrement
                ? "Enregistrement..."
                : categorieEdition
                  ? "Enregistrer les modifications"
                  : "Créer la catégorie"}
            </button>

            {categorieEdition && (
              <button
                type="button"
                className="admin-bouton-secondaire"
                onClick={annulerModification}
                disabled={enregistrement}
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-carte">
        <h2>Catégories de problèmes</h2>
        <p>{categories.length} catégorie(s) enregistrée(s)</p>

        {erreurCategories && (
          <p className="admin-erreur" role="alert">
            {erreurCategories}
          </p>
        )}

        {chargement ? (
          <p>Chargement...</p>
        ) : !erreurCategories && (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nom</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.map(categorie => (
                  <tr key={categorie.idCategorie}>
                    <td>#{categorie.idCategorie}</td>
                    <td>{categorie.nomCategorie}</td>
                    <td>{categorie.description || "—"}</td>
                    <td>
                      <div className="admin-actions-ligne">
                        <button
                          type="button"
                          className="admin-bouton-secondaire"
                          onClick={() =>
                            commencerModification(categorie)
                          }
                        >
                          Modifier
                        </button>

                        <button
                          type="button"
                          className="admin-bouton-danger"
                          onClick={() => {
                            setCategorieSuppression(categorie);
                            setErreurSuppression("");
                          }}
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {categories.length === 0 && (
              <p>Aucune catégorie enregistrée.</p>
            )}
          </div>
        )}
      </section>

      {categorieSuppression && (
        <section
          className="admin-carte admin-confirmation"
          role="alertdialog"
          aria-modal="false"
          aria-labelledby="titre-suppression"
        >
          <h2 id="titre-suppression">
            Confirmer la suppression
          </h2>

          <p>
            Voulez-vous supprimer la catégorie{" "}
            <strong>
              {categorieSuppression.nomCategorie}
            </strong>
            {" "}?
          </p>

          <p>
            Si des demandes de maintenance utilisent cette
            catégorie, le serveur refusera la suppression.
          </p>

          {erreurSuppression && (
            <p className="admin-erreur" role="alert">
              {erreurSuppression}
            </p>
          )}

          <div className="admin-actions-formulaire">
            <button
              type="button"
              className="admin-bouton-danger"
              onClick={confirmerSuppression}
              disabled={suppressionEnCours}
            >
              {suppressionEnCours
                ? "Suppression..."
                : "Confirmer la suppression"}
            </button>

            <button
              type="button"
              className="admin-bouton-secondaire"
              onClick={() => {
                setCategorieSuppression(null);
                setErreurSuppression("");
              }}
              disabled={suppressionEnCours}
            >
              Annuler
            </button>
          </div>
        </section>
      )}

      <section className="admin-carte">
        <h2>Rôles du système</h2>
        <p>{roles.length} rôle(s) configuré(s)</p>

        {erreurRoles && (
          <p className="admin-erreur" role="alert">
            {erreurRoles}
          </p>
        )}

        {chargement ? (
          <p>Chargement...</p>
        ) : !erreurRoles && (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nom du rôle</th>
                </tr>
              </thead>

              <tbody>
                {roles.map(role => (
                  <tr key={role.idRole}>
                    <td>#{role.idRole}</td>
                    <td>{role.nomRole}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
