using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ProjetSynthese.Server.Migrations
{
    /// <inheritdoc />
    public partial class ajoutonCascade : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_GroupeCoursEtudiant_Etudiants_EtudiantId",
                table: "GroupeCoursEtudiant");

            migrationBuilder.AddForeignKey(
                name: "FK_GroupeCoursEtudiant_Etudiants_EtudiantId",
                table: "GroupeCoursEtudiant",
                column: "EtudiantId",
                principalTable: "Etudiants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_GroupeCoursEtudiant_Etudiants_EtudiantId",
                table: "GroupeCoursEtudiant");

            migrationBuilder.AddForeignKey(
                name: "FK_GroupeCoursEtudiant_Etudiants_EtudiantId",
                table: "GroupeCoursEtudiant",
                column: "EtudiantId",
                principalTable: "Etudiants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
