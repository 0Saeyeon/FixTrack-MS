using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FixTrack.API.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "CATEGORIE_PROBLEME",
                columns: table => new
                {
                    IdCategorie = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    NomCategorie = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CATEGORIE_PROBLEME", x => x.IdCategorie);
                });

            migrationBuilder.CreateTable(
                name: "IMMEUBLE",
                columns: table => new
                {
                    IdImmeuble = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Adresse = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    Ville = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_IMMEUBLE", x => x.IdImmeuble);
                });

            migrationBuilder.CreateTable(
                name: "ROLE",
                columns: table => new
                {
                    IdRole = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    NomRole = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ROLE", x => x.IdRole);
                });

            migrationBuilder.CreateTable(
                name: "UTILISATEUR",
                columns: table => new
                {
                    IdUtilisateur = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Nom = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Prenom = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Courriel = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    MotDePasse = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IdRole = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UTILISATEUR", x => x.IdUtilisateur);
                    table.ForeignKey(
                        name: "FK_UTILISATEUR_ROLE_IdRole",
                        column: x => x.IdRole,
                        principalTable: "ROLE",
                        principalColumn: "IdRole",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "DEMANDE_MAINTENANCE",
                columns: table => new
                {
                    IdDemande = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Titre = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DateCreation = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Statut = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Priorite = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    IdLocataire = table.Column<int>(type: "int", nullable: false),
                    IdCategorie = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DEMANDE_MAINTENANCE", x => x.IdDemande);
                    table.ForeignKey(
                        name: "FK_DEMANDE_MAINTENANCE_CATEGORIE_PROBLEME_IdCategorie",
                        column: x => x.IdCategorie,
                        principalTable: "CATEGORIE_PROBLEME",
                        principalColumn: "IdCategorie",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_DEMANDE_MAINTENANCE_UTILISATEUR_IdLocataire",
                        column: x => x.IdLocataire,
                        principalTable: "UTILISATEUR",
                        principalColumn: "IdUtilisateur",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "LOGEMENT",
                columns: table => new
                {
                    IdLogement = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Numero = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    IdImmeuble = table.Column<int>(type: "int", nullable: false),
                    IdLocataire = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LOGEMENT", x => x.IdLogement);
                    table.ForeignKey(
                        name: "FK_LOGEMENT_IMMEUBLE_IdImmeuble",
                        column: x => x.IdImmeuble,
                        principalTable: "IMMEUBLE",
                        principalColumn: "IdImmeuble",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_LOGEMENT_UTILISATEUR_IdLocataire",
                        column: x => x.IdLocataire,
                        principalTable: "UTILISATEUR",
                        principalColumn: "IdUtilisateur",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "INTERVENTION",
                columns: table => new
                {
                    IdIntervention = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdDemande = table.Column<int>(type: "int", nullable: false),
                    IdTechnicien = table.Column<int>(type: "int", nullable: false),
                    DateAssignation = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DateDebut = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DateFin = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Statut = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_INTERVENTION", x => x.IdIntervention);
                    table.ForeignKey(
                        name: "FK_INTERVENTION_DEMANDE_MAINTENANCE_IdDemande",
                        column: x => x.IdDemande,
                        principalTable: "DEMANDE_MAINTENANCE",
                        principalColumn: "IdDemande",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_INTERVENTION_UTILISATEUR_IdTechnicien",
                        column: x => x.IdTechnicien,
                        principalTable: "UTILISATEUR",
                        principalColumn: "IdUtilisateur",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "PHOTO",
                columns: table => new
                {
                    IdPhoto = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UrlPhoto = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    IdDemande = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PHOTO", x => x.IdPhoto);
                    table.ForeignKey(
                        name: "FK_PHOTO_DEMANDE_MAINTENANCE_IdDemande",
                        column: x => x.IdDemande,
                        principalTable: "DEMANDE_MAINTENANCE",
                        principalColumn: "IdDemande",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RAPPORT_INTERVENTION",
                columns: table => new
                {
                    IdRapport = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdIntervention = table.Column<int>(type: "int", nullable: false),
                    DescriptionTravaux = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Commentaires = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    DateRapport = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RAPPORT_INTERVENTION", x => x.IdRapport);
                    table.ForeignKey(
                        name: "FK_RAPPORT_INTERVENTION_INTERVENTION_IdIntervention",
                        column: x => x.IdIntervention,
                        principalTable: "INTERVENTION",
                        principalColumn: "IdIntervention",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DEMANDE_MAINTENANCE_IdCategorie",
                table: "DEMANDE_MAINTENANCE",
                column: "IdCategorie");

            migrationBuilder.CreateIndex(
                name: "IX_DEMANDE_MAINTENANCE_IdLocataire",
                table: "DEMANDE_MAINTENANCE",
                column: "IdLocataire");

            migrationBuilder.CreateIndex(
                name: "IX_INTERVENTION_IdDemande",
                table: "INTERVENTION",
                column: "IdDemande");

            migrationBuilder.CreateIndex(
                name: "IX_INTERVENTION_IdTechnicien",
                table: "INTERVENTION",
                column: "IdTechnicien");

            migrationBuilder.CreateIndex(
                name: "IX_LOGEMENT_IdImmeuble_Numero",
                table: "LOGEMENT",
                columns: new[] { "IdImmeuble", "Numero" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_LOGEMENT_IdLocataire",
                table: "LOGEMENT",
                column: "IdLocataire");

            migrationBuilder.CreateIndex(
                name: "IX_PHOTO_IdDemande",
                table: "PHOTO",
                column: "IdDemande");

            migrationBuilder.CreateIndex(
                name: "IX_RAPPORT_INTERVENTION_IdIntervention",
                table: "RAPPORT_INTERVENTION",
                column: "IdIntervention",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UTILISATEUR_Courriel",
                table: "UTILISATEUR",
                column: "Courriel",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UTILISATEUR_IdRole",
                table: "UTILISATEUR",
                column: "IdRole");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "LOGEMENT");

            migrationBuilder.DropTable(
                name: "PHOTO");

            migrationBuilder.DropTable(
                name: "RAPPORT_INTERVENTION");

            migrationBuilder.DropTable(
                name: "IMMEUBLE");

            migrationBuilder.DropTable(
                name: "INTERVENTION");

            migrationBuilder.DropTable(
                name: "DEMANDE_MAINTENANCE");

            migrationBuilder.DropTable(
                name: "CATEGORIE_PROBLEME");

            migrationBuilder.DropTable(
                name: "UTILISATEUR");

            migrationBuilder.DropTable(
                name: "ROLE");
        }
    }
}
