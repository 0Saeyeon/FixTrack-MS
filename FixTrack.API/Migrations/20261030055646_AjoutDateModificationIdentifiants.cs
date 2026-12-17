using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FixTrack.API.Migrations
{
    /// <inheritdoc />
    public partial class AjoutDateModificationIdentifiants : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "DateModificationIdentifiantsUtc",
                table: "UTILISATEUR",
                type: "datetime2",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DateModificationIdentifiantsUtc",
                table: "UTILISATEUR");
        }
    }
}
