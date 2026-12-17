
import { Routes, Route, Navigate } from "react-router-dom";

import Connexion from "./pages/auth/Connexion";
import MotDePasseOublie from "./pages/auth/MotDePasseOublie";
import ReinitialiserMotDePasse from "./pages/auth/ReinitialiserMotDePasse";
import ProtectedRoute from "./routes/ProtectedRoute";

// ADMINISTRATEUR
import AdministrateurLayout from "./pages/administrateur/AdministrateurLayout";
import TableauDeBordAdministrateur from "./pages/administrateur/TableauDeBordAdministrateur";
import UtilisateursAdministrateur from "./pages/administrateur/UtilisateursAdministrateur";
import CreationComptesAdministrateur from "./pages/administrateur/CreationComptesAdministrateur";
import ParametresAdministrateur from "./pages/administrateur/ParametresAdministrateur";

// GESTIONNAIRE
import GestionnaireLayout from "./pages/gestionnaire/GestionnaireLayout";
import TableauDeBordGestionnaire from "./pages/gestionnaire/TableauDeBordGestionnaire";
import ImmeublesGestionnaire from "./pages/gestionnaire/ImmeublesGestionnaire";
import LogementsGestionnaire from "./pages/gestionnaire/LogementsGestionnaire";
import DemandesGestionnaire from "./pages/gestionnaire/DemandesGestionnaire";
import InterventionsGestionnaire from "./pages/gestionnaire/InterventionsGestionnaire";
import RapportsGestionnaire from "./pages/gestionnaire/RapportsGestionnaire";

// TECHNICIEN
import TableauDeBordTechnicien from "./pages/technicien/TableauDeBordTechnicien";
import MesInterventionsTechnicien from "./pages/technicien/MesInterventionsTechnicien";
import CalendrierTechnicien from "./pages/technicien/CalendrierTechnicien";
import MesRapportsTechnicien from "./pages/technicien/MesRapportsTechnicien";
import ProfilTechnicien from "./pages/technicien/ProfilTechnicien";

// LOCATAIRE
import LocataireLayout from "./pages/locataire/LocataireLayout";
import TableauDeBordLocataire from "./pages/locataire/TableauDeBordLocataire";
import MesDemandesLocataire from "./pages/locataire/MesDemandesLocataire";
import NouvelleDemandeLocataire from "./pages/locataire/NouvelleDemandeLocataire";

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/connexion" replace />}
      />

      {/* AUTHENTIFICATION */}
      <Route path="/connexion" element={<Connexion />} />

      <Route
        path="/mot-de-passe-oublie"
        element={<MotDePasseOublie />}
      />

      <Route
        path="/reinitialiser-mot-de-passe"
        element={<ReinitialiserMotDePasse />}
      />

      {/* ADMINISTRATEUR */}
      <Route
        element={
          <ProtectedRoute rolesAutorises={["Administrateur"]} />
        }
      >
        <Route
          path="/administrateur"
          element={<AdministrateurLayout />}
        >
          <Route
            index
            element={<TableauDeBordAdministrateur />}
          />
          <Route
            path="utilisateurs"
            element={<UtilisateursAdministrateur />}
          />
          <Route
            path="creation-comptes"
            element={<CreationComptesAdministrateur />}
          />
          <Route
            path="parametres"
            element={<ParametresAdministrateur />}
          />
        </Route>
      </Route>

      {/* GESTIONNAIRE */}
      <Route
        element={
          <ProtectedRoute rolesAutorises={["Gestionnaire"]} />
        }
      >
        <Route
          path="/gestionnaire"
          element={<GestionnaireLayout />}
        >
          <Route
            index
            element={<TableauDeBordGestionnaire />}
          />
          <Route
            path="immeubles"
            element={<ImmeublesGestionnaire />}
          />
          <Route
            path="logements"
            element={<LogementsGestionnaire />}
          />
          <Route
            path="demandes"
            element={<DemandesGestionnaire />}
          />
          <Route
            path="interventions"
            element={<InterventionsGestionnaire />}
          />
          <Route
            path="rapports"
            element={<RapportsGestionnaire />}
          />
        </Route>
      </Route>

      {/* TECHNICIEN */}
      <Route
        element={
          <ProtectedRoute rolesAutorises={["Technicien"]} />
        }
      >
        <Route
          path="/technicien"
          element={<TableauDeBordTechnicien />}
        />
        <Route
          path="/technicien/interventions"
          element={<MesInterventionsTechnicien />}
        />
        <Route
          path="/technicien/calendrier"
          element={<CalendrierTechnicien />}
        />
        <Route
          path="/technicien/rapports"
          element={<MesRapportsTechnicien />}
        />
        <Route
          path="/technicien/profil"
          element={<ProfilTechnicien />}
        />
      </Route>

      {/* LOCATAIRE */}
      <Route
        element={
          <ProtectedRoute rolesAutorises={["Locataire"]} />
        }
      >
        <Route
          path="/locataire"
          element={<LocataireLayout />}
        >
          <Route
            index
            element={<TableauDeBordLocataire />}
          />
          <Route
            path="mes-demandes"
            element={<MesDemandesLocataire />}
          />
          <Route
            path="nouvelle-demande"
            element={<NouvelleDemandeLocataire />}
          />
        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate to="/connexion" replace />}
      />
    </Routes>
  );
}
