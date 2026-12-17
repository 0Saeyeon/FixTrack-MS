import { useEffect, useId, useRef } from "react";
import "./FormulaireGestionnaireModal.css";

export default function FormulaireGestionnaireModal({
  titre,
  enregistrement,
  onFermer,
  children
}) {
  const modalRef = useRef(null);
  const titreId = useId();

  useEffect(() => {
    const modal = modalRef.current;
    if (!modal) return;

    const ancienneValeurOverflow = document.documentElement.style.overflow;
    if (!modal.open) modal.showModal();
    document.documentElement.style.overflow = "hidden";

    return () => {
      if (modal.open) modal.close();
      document.documentElement.style.overflow = ancienneValeurOverflow;
    };
  }, []);

  return (
    <dialog
      ref={modalRef}
      className="gestionnaire-modal gestionnaire-formulaire-modal"
      aria-labelledby={titreId}
      onCancel={(event) => {
        event.preventDefault();
        if (!enregistrement) onFermer();
      }}
    >
      <div className="gestionnaire-modal-entete">
        <h3 id={titreId}>{titre}</h3>
        <button
          type="button"
          className="gestionnaire-btn-fermer"
          onClick={onFermer}
          disabled={enregistrement}
        >
          Fermer
        </button>
      </div>
      <div className="gestionnaire-formulaire-contenu">{children}</div>
    </dialog>
  );
}
