# Installation locale — FixTrack M&S

## 1. Prérequis

- SQL Server Express installé localement, service `MSSQL$SQLEXPRESS` démarré ; authentification Windows.
- SDK .NET 8 ou compatible avec le projet net8.0 ; runtimes .NET 8 et ASP.NET Core 8.
- Node.js 22.13+ ou 24 et npm.
- Git.

Dans PowerShell :

```powershell
dotnet --list-sdks
dotnet --list-runtimes
node --version
npm --version
Get-Service 'MSSQL$SQLEXPRESS'
```

## 2. Cloner

```powershell
git clone https://github.com/0Saeyeon/FixTrack-MS.git
cd FixTrack-MS
dotnet restore
dotnet build
dotnet dev-certs https --trust
```

Si le projet est déjà présent, exécuter les commandes depuis le dossier contenant `FixTrack.sln`.

## 3. Base de démonstration (recommandée pour une nouvelle installation)

Le programme suivant crée ou migre **uniquement** la base locale `FixTrackDemoDB` sur `localhost\SQLEXPRESS`. Il ne lit pas la configuration de l'application ni ta base scolaire `FixTrackDB`.

```powershell
dotnet run --project .\tools\FixTrack.DemoSeed\FixTrack.DemoSeed.csproj
```

Le programme ajoute des rôles, comptes fictifs, immeubles, logements, demandes, interventions et rapports. Il génère un mot de passe aléatoire commun aux comptes locaux, l'affiche une seule fois dans le terminal et stocke des hachages en base. Conserver cette valeur localement, sans l'ajouter au dépôt, au README ou aux captures.

| Rôle | Courriel de démonstration |
| --- | --- |
| Administrateur | admin@fixtrack.example.test |
| Gestionnaire | gestionnaire@fixtrack.example.test |
| Technicien | technicien@fixtrack.example.test |
| Technicien (2) | technicien2@fixtrack.example.test |
| Locataire | locataire@fixtrack.example.test |
| Locataire (2) | locataire2@fixtrack.example.test |

Si la base de démonstration contient déjà des données, l'outil ne réécrit pas les comptes ni leurs mots de passe. Il n'efface aucune base. La connexion est volontairement limitée à l'instance SQL Express locale et à ce nom de base.

## 4. Lancer l'API avec la base de démonstration

Depuis la racine du projet, dans PowerShell :

```powershell
$env:ASPNETCORE_ENVIRONMENT = "Development"
$env:DOTNET_ENVIRONMENT = "Development"
$env:ConnectionStrings__FixTrackConnection = 'Server=localhost\SQLEXPRESS;Database=FixTrackDemoDB;Trusted_Connection=True;TrustServerCertificate=True'

$bytes = New-Object byte[] 48
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
$env:Jwt__Key = [Convert]::ToBase64String($bytes)
$env:Jwt__Issuer = "FixTrackDemo"
$env:Jwt__Audience = "FixTrackDemoFrontend"
$env:Frontend__BaseUrl = "http://localhost:5173"

dotnet run --project .\FixTrack.API\FixTrack.API.csproj --no-launch-profile --urls "https://localhost:7022;http://localhost:5063"
```

Ces paramètres vivent dans le terminal courant ; ils ne modifient pas les fichiers du projet. Une nouvelle clé JWT invalide les anciens jetons : reconnectez-vous après un redémarrage avec une nouvelle clé.

Ouvrir https://localhost:7022/swagger/index.html. Le certificat de développement doit être approuvé localement.

**Installation scolaire existante :** continuer à utiliser la configuration locale déjà fonctionnelle et le profil HTTPS habituel si l'objectif est de conserver ses propres données. Ne pas appliquer les paramètres de démonstration à un environnement réel.

Les fonctions de courriel nécessitent une configuration SMTP distincte, locale et non versionnée : `Smtp:Host`, `Smtp:Port`, `Smtp:UserName`, `Smtp:Password`, `Smtp:FromEmail`, `Smtp:FromName`. Le jeu de données fictives ne configure pas l'envoi de courriel.

## 5. Frontend

Dans un second PowerShell, depuis la racine du projet :

```powershell
cd .\fixtrack-frontend
npm ci
$env:VITE_API_URL = "https://localhost:7022"
npm run dev -- --port 5173 --strictPort
```

Ouvrir http://localhost:5173. Se connecter avec l'un des comptes affichés lors de l'initialisation.

La configuration CORS de l'API autorise exactement http://localhost:5173. Si nécessaire, libérer le port plutôt que de laisser Vite en choisir un autre.

## 6. Vérifications

```powershell
# Depuis FixTrack/
dotnet build

# Depuis FixTrack/fixtrack-frontend/
npm run build
```

Suivre [TESTS.md](TESTS.md). Arrêter chaque serveur avec Ctrl+C dans son propre terminal. Les données de démonstration restent dans la base locale.

Ce guide vise l'exécution locale, pas l'hébergement en production.
