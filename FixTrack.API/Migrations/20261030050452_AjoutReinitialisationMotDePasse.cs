using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FixTrack.API.Migrations
{
    /// <inheritdoc />
    public partial class AjoutReinitialisationMotDePasse : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "REINITIALISATION_MOT_DE_PASSE",
                columns: table => new
                {
                    IdReinitialisation = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    IdUtilisateur = table.Column<int>(type: "int", nullable: false),
                    JetonHash = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    DateExpirationUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    DateUtilisationUtc = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_REINITIALISATION_MOT_DE_PASSE", x => x.IdReinitialisation);
                    table.ForeignKey(
                        name: "FK_REINITIALISATION_MOT_DE_PASSE_UTILISATEUR_IdUtilisateur",
                        column: x => x.IdUtilisateur,
                        principalTable: "UTILISATEUR",
                        principalColumn: "IdUtilisateur",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_REINITIALISATION_MOT_DE_PASSE_IdUtilisateur",
                table: "REINITIALISATION_MOT_DE_PASSE",
                column: "IdUtilisateur");

            migrationBuilder.CreateIndex(
                name: "IX_REINITIALISATION_MOT_DE_PASSE_JetonHash",
                table: "REINITIALISATION_MOT_DE_PASSE",
                column: "JetonHash",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "REINITIALISATION_MOT_DE_PASSE");
        }
    }
}
