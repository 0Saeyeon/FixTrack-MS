using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FixTrack.API.Migrations
{
    /// <inheritdoc />
    public partial class AjoutIndexUniqueNomRole : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_ROLE_NomRole",
                table: "ROLE",
                column: "NomRole",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ROLE_NomRole",
                table: "ROLE");
        }
    }
}
