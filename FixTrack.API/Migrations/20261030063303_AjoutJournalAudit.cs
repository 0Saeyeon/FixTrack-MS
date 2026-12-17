using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FixTrack.API.Migrations
{
    /// <inheritdoc />
    public partial class AjoutJournalAudit : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "JOURNAL_AUDIT",
                columns: table => new
                {
                    IdJournalAudit = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Action = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    TypeEntite = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    IdEntite = table.Column<int>(type: "int", nullable: true),
                    IdUtilisateur = table.Column<int>(type: "int", nullable: true),
                    AncienneValeur = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    NouvelleValeur = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    DateAction = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_JOURNAL_AUDIT", x => x.IdJournalAudit);
                });

            migrationBuilder.CreateIndex(
                name: "IX_JOURNAL_AUDIT_DateAction",
                table: "JOURNAL_AUDIT",
                column: "DateAction");

            migrationBuilder.CreateIndex(
                name: "IX_JOURNAL_AUDIT_IdUtilisateur",
                table: "JOURNAL_AUDIT",
                column: "IdUtilisateur");

            migrationBuilder.CreateIndex(
                name: "IX_JOURNAL_AUDIT_TypeEntite_IdEntite",
                table: "JOURNAL_AUDIT",
                columns: new[] { "TypeEntite", "IdEntite" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "JOURNAL_AUDIT");
        }
    }
}
