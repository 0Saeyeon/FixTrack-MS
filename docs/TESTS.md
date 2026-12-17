# Grille de validation fonctionnelle

Utiliser uniquement des données fictives. Le jeu de démonstration contient plusieurs cas de figure (demandes ouvertes, en cours, résolues et fermées ; interventions assignées, actives et terminées).

| Module | Vérification | Résultat attendu |
| --- | --- | --- |
| Authentification | Se connecter avec chacun des quatre rôles | Redirection vers l'espace autorisé |
| Locataire | Créer une demande et consulter ses demandes | La demande est enregistrée et visible |
| Gestionnaire | Ajouter puis modifier un immeuble et un logement | Liste actualisée, données conservées après rechargement |
| Gestionnaire | Saisir un locataire inexistant | Erreur visible dans le formulaire |
| Gestionnaire | Modifier la priorité d'une demande ouverte | Priorité mise à jour ; statistiques actualisées |
| Gestionnaire | Combiner statut et priorité | Résultats limités aux critères |
| Gestionnaire | Ouvrir une fiche de demande, intervention ou rapport | Fenêtre modale, bouton Fermer et défilement |
| Gestionnaire | Assigner une demande ouverte à un technicien | Intervention créée et visible dans son espace |
| Technicien | Démarrer puis terminer une intervention | Les statuts évoluent conformément aux règles métier |
| Technicien | Consulter une intervention urgente active | Compteur et priorité affichés |
| Technicien | Rédiger et relire un rapport | Rapport sauvegardé |
| Administrateur | Consulter les comptes et créer un compte de test | Mise à jour de la liste des utilisateurs |
| Mobile | Tester les quatre espaces et la connexion à largeur réduite | Navigation, tableaux et formulaires utilisables |

## Tests API à reproduire dans Swagger

- Vérifier que les routes protégées refusent les appels non authentifiés.
- Utiliser un jeton du rôle approprié pour tester les opérations.
- Envoyer une priorité invalide : refus de validation.
- Tenter une modification de priorité avec un rôle non autorisé : refus.
- Vérifier la persistance des données en rechargeant le navigateur.

Ne jamais partager de jeton, de mot de passe, de photo personnelle ni de réponse contenant des données réelles dans des captures.

L'application a fait l'objet de tests fonctionnels manuels sur le poste de développement. Cette grille permet de les reproduire ; elle ne se présente pas comme une suite automatisée complète.
