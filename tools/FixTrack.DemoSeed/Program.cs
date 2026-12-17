using System.Security.Cryptography;
using FixTrack.API.Data;
using FixTrack.API.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

// Outil local de démonstration. Aucun accès à FixTrackDB, ni aux
// chaînes de connexion de l'application ou aux variables d'environnement.
const string connection = @"Server=localhost\SQLEXPRESS;Database=FixTrackDemoDB;Trusted_Connection=True;TrustServerCertificate=True";

var options = new DbContextOptionsBuilder<FixTrackDbContext>()
    .UseSqlServer(connection, sql => sql.MigrationsAssembly(
        typeof(FixTrackDbContext).Assembly.GetName().Name!))
    .Options;

await using var db = new FixTrackDbContext(options);

Console.WriteLine("Initialisation locale : FixTrackDemoDB (SQL Server Express).");
await db.Database.MigrateAsync();

// Ne pas modifier les enregistrements déjà saisis dans la base de démonstration.
if (await db.Utilisateurs.AnyAsync() ||
    await db.Immeubles.AnyAsync() ||
    await db.Logements.AnyAsync() ||
    await db.DemandesMaintenance.AnyAsync() ||
    await db.CategoriesProbleme.AnyAsync())
{
    Console.WriteLine("Cette base contient déjà des données. Aucune donnée de démonstration ajoutée.");
    Console.WriteLine("Utilisez les comptes existants. Aucun mot de passe n'a été modifié.");
    return;
}

await using var tx = await db.Database.BeginTransactionAsync();

var roles = await db.Roles.ToDictionaryAsync(r => r.NomRole);
foreach (var nom in new[] { "Administrateur", "Gestionnaire", "Technicien", "Locataire" })
{
    if (!roles.ContainsKey(nom))
    {
        var role = new Role { NomRole = nom };
        db.Roles.Add(role);
        roles.Add(nom, role);
    }
}

// Mot de passe aléatoire, généré à chaque première initialisation.
// Sa valeur n'est ni codée en dur, ni enregistrée dans un fichier texte.
var motDePasse = Convert.ToHexString(RandomNumberGenerator.GetBytes(16)) + "!aA1";
var hasher = new PasswordHasher<Utilisateur>();
Utilisateur Compte(string prenom, string nom, string courriel, string role)
{
    var utilisateur = new Utilisateur
    {
        Prenom = prenom,
        Nom = nom,
        Courriel = courriel,
        Role = roles[role],
        VersionSession = 0
    };
    utilisateur.MotDePasse = hasher.HashPassword(utilisateur, motDePasse);
    db.Utilisateurs.Add(utilisateur);
    return utilisateur;
}

var admin = Compte("Admin", "Démo", "admin@fixtrack.example.test", "Administrateur");
var gestionnaire = Compte("Camille", "Démo", "gestionnaire@fixtrack.example.test", "Gestionnaire");
var tech1 = Compte("Alex", "Démo", "technicien@fixtrack.example.test", "Technicien");
var tech2 = Compte("Léa", "Démo", "technicien2@fixtrack.example.test", "Technicien");
var loc1 = Compte("Emma", "Démo", "locataire@fixtrack.example.test", "Locataire");
var loc2 = Compte("Noah", "Démo", "locataire2@fixtrack.example.test", "Locataire");

var immeubleA = new Immeuble { Adresse = "100, rue Exemple", Ville = "Ville fictive" };
var immeubleB = new Immeuble { Adresse = "200, avenue Démonstration", Ville = "Ville fictive" };
var immeubleC = new Immeuble { Adresse = "300, place Test", Ville = "Ville fictive" };
db.Immeubles.AddRange(immeubleA, immeubleB, immeubleC);
db.Logements.AddRange(
    new Logement { Numero = "101", Immeuble = immeubleA, Locataire = loc1 },
    new Logement { Numero = "102", Immeuble = immeubleA },
    new Logement { Numero = "201", Immeuble = immeubleB, Locataire = loc2 },
    new Logement { Numero = "202", Immeuble = immeubleB },
    new Logement { Numero = "301", Immeuble = immeubleC }
);

var plomberie = new CategorieProbleme { NomCategorie = "Plomberie", Description = "Réseaux d'eau et sanitaires" };
var electricite = new CategorieProbleme { NomCategorie = "Électricité", Description = "Éclairage et installations électriques" };
var chauffage = new CategorieProbleme { NomCategorie = "Chauffage", Description = "Chauffage et ventilation" };
var entretien = new CategorieProbleme { NomCategorie = "Entretien", Description = "Entretien général" };
db.CategoriesProbleme.AddRange(plomberie, electricite, chauffage, entretien);

var maintenant = DateTime.UtcNow;
DemandeMaintenance Demande(string titre, string description, string priorite,
    string statut, Utilisateur locataire, CategorieProbleme categorie, int jours)
{
    var demande = new DemandeMaintenance
    {
        Titre = titre, Description = description, Priorite = priorite,
        Statut = statut, Locataire = locataire, Categorie = categorie,
        DateCreation = maintenant.AddDays(-jours)
    };
    db.DemandesMaintenance.Add(demande);
    return demande;
}

var d1 = Demande("Fuite sous l'évier", "Fuite constatée au niveau du raccord sous l'évier.", "Urgente", "En cours", loc1, plomberie, 2);
var d2 = Demande("Éclairage du couloir", "Luminaire intermittent dans le couloir.", "Haute", "En cours", loc2, electricite, 4);
var d3 = Demande("Chauffage irrégulier", "La température de la pièce varie.", "Normale", "Ouvert", loc1, chauffage, 1);
var d4 = Demande("Poignée de porte", "La poignée nécessite un ajustement.", "Basse", "Ouvert", loc2, entretien, 3);
var d5 = Demande("Robinet qui goutte", "Vérification du joint et du raccord.", "Normale", "Résolu", loc1, plomberie, 12);
var d6 = Demande("Éclairage de l'entrée", "Remplacement du luminaire défectueux.", "Normale", "Fermé", loc2, electricite, 16);
var d7 = Demande("Grille de ventilation", "La grille doit être nettoyée.", "Basse", "Ouvert", loc1, chauffage, 6);
var d8 = Demande("Prise électrique à vérifier", "Contrôle du fonctionnement de la prise.", "Haute", "Ouvert", loc2, electricite, 2);

Intervention InterventionPour(DemandeMaintenance demande, Utilisateur technicien,
    string statut, int jours)
{
    var intervention = new Intervention
    {
        Demande = demande, Technicien = technicien, Statut = statut,
        DateAssignation = maintenant.AddDays(-jours),
        DateDebut = statut == "Assignee" ? null : maintenant.AddDays(-jours).AddHours(1),
        DateFin = statut == "Terminee" ? maintenant.AddDays(-jours).AddHours(3) : null
    };
    db.Interventions.Add(intervention);
    return intervention;
}

InterventionPour(d1, tech1, "Assignee", 1);
InterventionPour(d2, tech2, "EnCours", 3);
var i5 = InterventionPour(d5, tech1, "Terminee", 10);
var i6 = InterventionPour(d6, tech2, "Terminee", 14);
db.RapportsIntervention.AddRange(
    new RapportIntervention
    {
        Intervention = i5, DateRapport = i5.DateFin!.Value,
        DescriptionTravaux = "Inspection du robinet, remplacement du joint et vérification de l'étanchéité.",
        Commentaires = "Aucune fuite constatée après la vérification."
    },
    new RapportIntervention
    {
        Intervention = i6, DateRapport = i6.DateFin!.Value,
        DescriptionTravaux = "Remplacement du luminaire et contrôle de son fonctionnement.",
        Commentaires = "Éclairage fonctionnel."
    }
);

await db.SaveChangesAsync();
await tx.CommitAsync();

Console.WriteLine("Données fictives créées : 6 comptes, 3 immeubles, 5 logements, 8 demandes, 4 interventions et 2 rapports.");
Console.WriteLine("Comptes locaux de démonstration (ne pas publier le mot de passe) :");
foreach (var utilisateur in new[] { admin, gestionnaire, tech1, tech2, loc1, loc2 })
    Console.WriteLine($"  {utilisateur.Role.NomRole,-16} {utilisateur.Courriel}");
Console.WriteLine($"Mot de passe commun de cette démonstration : {motDePasse}");
Console.WriteLine("Conservez-le localement. N'utilisez pas ces comptes pour un service public.");
