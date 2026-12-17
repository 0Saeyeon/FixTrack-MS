# FixTrack M&S — Gestion immobilière et maintenance

**Application web full-stack | React · ASP.NET Core · Entity Framework Core · SQL Server**

FixTrack M&S centralise les demandes de maintenance d'un parc immobilier, de la déclaration d'un problème par un locataire jusqu'au rapport de travaux du technicien. Le projet a été développé dans le cadre d'une formation en développement logiciel, puis enrichi pour un portfolio professionnel.

![Tableau de bord gestionnaire](docs/screenshots/gestionnaire-dashboard.png)

## Fonctionnalités

| Espace | Fonctionnalités |
| --- | --- |
| Gestionnaire | Tableau de bord, gestion des immeubles et logements, suivi et priorisation des demandes, assignation de techniciens, consultation des interventions et rapports |
| Locataire | Tableau de bord, création de demandes avec possibilité d'ajouter des photos, suivi de ses demandes |
| Technicien | Tableau de bord, interventions assignées, démarrage et fin des travaux, calendrier, rapports, compteur des urgences |
| Administrateur | Vue d'ensemble des comptes, consultation des utilisateurs, création de comptes gestionnaires et techniciens |

### Parcours de maintenance

1. Le locataire signale un problème dans son logement.
2. Le gestionnaire consulte la demande, ajuste sa priorité et assigne un technicien.
3. Le technicien consulte l'intervention, démarre puis termine les travaux.
4. Il rédige un rapport d'intervention.
5. Le gestionnaire suit la résolution et la fermeture de la demande.

Les listes du gestionnaire proposent la recherche, des filtres par statut, priorité ou technicien selon le module, ainsi que des fenêtres de consultation et de saisie adaptées aux écrans mobiles.

## Aperçu

| Connexion | Espace administrateur |
| --- | --- |
| ![Connexion](docs/screenshots/login.png) | ![Administrateur](docs/screenshots/administrateur-dashboard.png) |
| **Espace technicien** | **Espace locataire** |
| ![Technicien](docs/screenshots/technicien-dashboard.png) | ![Locataire](docs/screenshots/locataire-dashboard.png) |
| **Demandes et filtres** | **Fiche de rapport** |
| ![Demandes](docs/screenshots/demandes.png) | ![Rapport](docs/screenshots/rapport.png) |
| **Interface mobile** | **Documentation API** |
| ![Mobile](docs/screenshots/mobile.png) | ![Swagger](docs/screenshots/swagger.png) |

## Technologies

- **Frontend :** React 19, React Router, Vite, JavaScript, CSS responsive.
- **Backend :** C#, ASP.NET Core Web API (.NET 8), API REST.
- **Persistance :** Entity Framework Core 8, SQL Server, migrations.
- **Authentification :** JWT Bearer, hachage des mots de passe par ASP.NET Core Identity, contrôle des accès par rôle.
- **Documentation API :** Swagger/OpenAPI en développement.
- **Services complémentaires :** réinitialisation du mot de passe par courriel (SMTP à configurer), journal d'audit, limitation des requêtes de récupération du mot de passe.

## Architecture

```mermaid
flowchart LR
    A["React / Vite"] -->|"HTTPS / JSON / JWT"| B["ASP.NET Core Web API"]
    B --> C["Contrôleurs et services"]
    C --> D["Entity Framework Core"]
    D --> E[("SQL Server")]
```

```text
FixTrack/
├── FixTrack.API/
│   ├── Controllers/
│   ├── DTOs/
│   ├── Data/
│   ├── Models/
│   ├── Migrations/
│   └── Services/
├── fixtrack-frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── contexts/
│       ├── pages/
│       ├── routes/
│       └── services/
├── tools/FixTrack.DemoSeed/
├── docs/
│   ├── INSTALLATION.md
│   ├── TESTS.md
│   └── screenshots/
└── FixTrack.sln
```

## Démarrage local

Prérequis : Windows, SDK .NET 8 ou SDK compatible avec la cible net8.0 et les runtimes .NET/ASP.NET Core 8, SQL Server Express (instance SQLEXPRESS), Node.js 22.13+ ou 24, npm.

1. Cloner le dépôt.
2. Créer une base fictive indépendante `FixTrackDemoDB` avec l'outil local de démonstration.
3. Configurer la connexion SQL Server et la clé JWT localement.
4. Lancer l'API et le frontend dans deux terminaux.

Les commandes complètes, la configuration et les comptes de démonstration sont décrits dans [le guide d'installation](docs/INSTALLATION.md).

- Frontend : http://localhost:5173
- API Swagger : https://localhost:7022/swagger/index.html

## Validation

Les parcours fonctionnels ont été testés manuellement sur l'application locale : authentification selon les quatre rôles, gestion des demandes et interventions, priorités, formulaires, filtres, fenêtres modales et affichage mobile.

Voir [la grille de validation](docs/TESTS.md) pour reproduire ces vérifications. L'initialisateur de démonstration est fourni séparément pour faciliter une installation propre.

## Données et sécurité

Projet de démonstration : utiliser uniquement des données fictives. Les mots de passe, clés JWT, paramètres SMTP privés, fichiers téléversés et bases personnelles ne doivent pas être versionnés. Le service de démarrage en mode local n'est pas une configuration de production.

## Contexte

Projet académique enrichi dans une démarche de portfolio : développement full-stack, modélisation relationnelle, API REST, gestion des accès, interfaces utilisateur et validation fonctionnelle.
