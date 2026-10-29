using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FixTrack.API.Migrations
{
    /// <inheritdoc />
    public partial class AjoutIndexUniqueInterventionIdDemande : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_INTERVENTION_IdDemande",
                table: "INTERVENTION");

            migrationBuilder.CreateIndex(
                name: "IX_INTERVENTION_IdDemande",
                table: "INTERVENTION",
                column: "IdDemande",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_INTERVENTION_IdDemande",
                table: "INTERVENTION");

            migrationBuilder.CreateIndex(
                name: "IX_INTERVENTION_IdDemande",
                table: "INTERVENTION",
                column: "IdDemande");
        }
    }
}
