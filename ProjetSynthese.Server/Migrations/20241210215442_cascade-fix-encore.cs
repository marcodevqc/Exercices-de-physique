using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ProjetSynthese.Server.Migrations
{
    /// <inheritdoc />
    public partial class cascadefixencore : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Activities_Enseignants_AuteurUtilisateurId",
                table: "Activities");

            migrationBuilder.DropForeignKey(
                name: "FK_ExercicesInstance_AspNetUsers_UtilisateurId",
                table: "ExercicesInstance");

            migrationBuilder.DropForeignKey(
                name: "FK_ExercicesInstance_Exercices_ExerciceId",
                table: "ExercicesInstance");

            migrationBuilder.AddForeignKey(
                name: "FK_Activities_Enseignants_AuteurUtilisateurId",
                table: "Activities",
                column: "AuteurUtilisateurId",
                principalTable: "Enseignants",
                principalColumn: "UtilisateurId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ExercicesInstance_AspNetUsers_UtilisateurId",
                table: "ExercicesInstance",
                column: "UtilisateurId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ExercicesInstance_Exercices_ExerciceId",
                table: "ExercicesInstance",
                column: "ExerciceId",
                principalTable: "Exercices",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Activities_Enseignants_AuteurUtilisateurId",
                table: "Activities");

            migrationBuilder.DropForeignKey(
                name: "FK_ExercicesInstance_AspNetUsers_UtilisateurId",
                table: "ExercicesInstance");

            migrationBuilder.DropForeignKey(
                name: "FK_ExercicesInstance_Exercices_ExerciceId",
                table: "ExercicesInstance");

            migrationBuilder.AddForeignKey(
                name: "FK_Activities_Enseignants_AuteurUtilisateurId",
                table: "Activities",
                column: "AuteurUtilisateurId",
                principalTable: "Enseignants",
                principalColumn: "UtilisateurId",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ExercicesInstance_AspNetUsers_UtilisateurId",
                table: "ExercicesInstance",
                column: "UtilisateurId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ExercicesInstance_Exercices_ExerciceId",
                table: "ExercicesInstance",
                column: "ExerciceId",
                principalTable: "Exercices",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
