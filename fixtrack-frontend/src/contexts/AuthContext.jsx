
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { connexion as connexionAPI } from "../services/authService";

const AuthContext = createContext(null);

const CLE_SESSION = "fixtrack_session";

function lireSession() {
  try {
    const session = sessionStorage.getItem(CLE_SESSION);

    if (!session) return null;

    const donnees = JSON.parse(session);
    const expiration = new Date(donnees?.expirationUtc).getTime();

    if (
      !donnees?.token ||
      !donnees?.utilisateur?.role ||
      !Number.isFinite(expiration) ||
      expiration <= Date.now()
    ) {
      sessionStorage.removeItem(CLE_SESSION);
      return null;
    }

    return donnees;
  } catch {
    sessionStorage.removeItem(CLE_SESSION);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(lireSession);

  const utilisateur = session?.utilisateur ?? null;
  const token = session?.token ?? null;
  const expirationUtc = session?.expirationUtc ?? null;

  function seDeconnecter() {
    sessionStorage.removeItem(CLE_SESSION);
    setSession(null);
  }

  useEffect(() => {
    if (!expirationUtc) return;

    const expiration = new Date(expirationUtc).getTime();
    const tempsRestant = expiration - Date.now();

    if (!Number.isFinite(tempsRestant) || tempsRestant <= 0) {
      seDeconnecter();
      return;
    }

    const minuteur = window.setTimeout(() => {
      seDeconnecter();
    }, Math.min(tempsRestant, 2147483647));

    return () => window.clearTimeout(minuteur);
  }, [expirationUtc]);

  async function seConnecter(courriel, motDePasse) {
    const resultat = await connexionAPI(courriel, motDePasse);

    if (
      !resultat?.token ||
      !resultat?.utilisateur?.role ||
      !resultat?.expirationUtc
    ) {
      throw new Error("Réponse d'authentification incomplète.");
    }

    const expiration = new Date(resultat.expirationUtc).getTime();

    if (!Number.isFinite(expiration) || expiration <= Date.now()) {
      throw new Error("Le jeton d'authentification est expiré.");
    }

    const nouvelleSession = {
      utilisateur: resultat.utilisateur,
      token: resultat.token,
      expirationUtc: resultat.expirationUtc
    };

    sessionStorage.setItem(
      CLE_SESSION,
      JSON.stringify(nouvelleSession)
    );

    setSession(nouvelleSession);

    return resultat.utilisateur;
  }

  const expiration = expirationUtc
    ? new Date(expirationUtc).getTime()
    : NaN;

  const estConnecte = Boolean(
    utilisateur &&
    token &&
    Number.isFinite(expiration) &&
    expiration > Date.now()
  );

  return (
    <AuthContext.Provider
      value={{
        utilisateur,
        token,
        expirationUtc,
        estConnecte,
        seConnecter,
        seDeconnecter
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth doit être utilisé dans AuthProvider."
    );
  }

  return context;
}
