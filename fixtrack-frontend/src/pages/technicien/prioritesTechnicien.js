export function compterUrgentesActives(interventions) {
  const actives = interventions.filter(
    (i) => i.statut === "Assignee" || i.statut === "EnCours"
  );
  // Ne pas afficher un faux zéro si l'API n'expose pas encore la priorité.
  if (actives.some((i) =>
    !["Urgente", "Haute", "Normale", "Basse"].includes(i.priorite)
  )) return null;

  return actives.filter((i) => i.priorite === "Urgente").length;
}
