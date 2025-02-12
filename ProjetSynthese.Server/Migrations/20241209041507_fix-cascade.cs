using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ProjetSynthese.Server.Migrations
{
    /// <inheritdoc />
    public partial class fixcascade : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Activities_Enseignants_AuteurUtilisateurId",
                table: "Activities");

            migrationBuilder.DropForeignKey(
                name: "FK_Etudiants_AspNetUsers_UtilisateurId",
                table: "Etudiants");

            migrationBuilder.DropForeignKey(
                name: "FK_Exercices_Enseignants_AuteurUtilisateurId",
                table: "Exercices");

            migrationBuilder.DropForeignKey(
                name: "FK_GroupeCoursEtudiant_LsGroupeCours_GroupeCoursId",
                table: "GroupeCoursEtudiant");

            migrationBuilder.DropForeignKey(
                name: "FK_LsGroupeCours_Enseignants_EnseignantId",
                table: "LsGroupeCours");

            migrationBuilder.DropForeignKey(
                name: "FK_Notifications_Activities_ActiviteId",
                table: "Notifications");

            migrationBuilder.DropIndex(
                name: "IX_Exercices_AuteurUtilisateurId",
                table: "Exercices");

            migrationBuilder.AlterColumn<int>(
                name: "ExerciceId",
                table: "Variables",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AlterColumn<string>(
                name: "AuteurUtilisateurId",
                table: "Exercices",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)",
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "ActiviteId",
                table: "Exercices",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<int>(
                name: "AuteurId",
                table: "Exercices",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Exercices_AuteurId",
                table: "Exercices",
                column: "AuteurId");

            migrationBuilder.AddForeignKey(
                name: "FK_Activities_Enseignants_AuteurUtilisateurId",
                table: "Activities",
                column: "AuteurUtilisateurId",
                principalTable: "Enseignants",
                principalColumn: "UtilisateurId",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Etudiants_AspNetUsers_UtilisateurId",
                table: "Etudiants",
                column: "UtilisateurId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Exercices_Enseignants_AuteurId",
                table: "Exercices",
                column: "AuteurId",
                principalTable: "Enseignants",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_GroupeCoursEtudiant_LsGroupeCours_GroupeCoursId",
                table: "GroupeCoursEtudiant",
                column: "GroupeCoursId",
                principalTable: "LsGroupeCours",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_LsGroupeCours_Enseignants_EnseignantId",
                table: "LsGroupeCours",
                column: "EnseignantId",
                principalTable: "Enseignants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Notifications_Activities_ActiviteId",
                table: "Notifications",
                column: "ActiviteId",
                principalTable: "Activities",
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
                name: "FK_Etudiants_AspNetUsers_UtilisateurId",
                table: "Etudiants");

            migrationBuilder.DropForeignKey(
                name: "FK_Exercices_Enseignants_AuteurId",
                table: "Exercices");

            migrationBuilder.DropForeignKey(
                name: "FK_GroupeCoursEtudiant_LsGroupeCours_GroupeCoursId",
                table: "GroupeCoursEtudiant");

            migrationBuilder.DropForeignKey(
                name: "FK_LsGroupeCours_Enseignants_EnseignantId",
                table: "LsGroupeCours");

            migrationBuilder.DropForeignKey(
                name: "FK_Notifications_Activities_ActiviteId",
                table: "Notifications");

            migrationBuilder.DropIndex(
                name: "IX_Exercices_AuteurId",
                table: "Exercices");

            migrationBuilder.DropColumn(
                name: "AuteurId",
                table: "Exercices");

            migrationBuilder.AlterColumn<int>(
                name: "ExerciceId",
                table: "Variables",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "AuteurUtilisateurId",
                table: "Exercices",
                type: "nvarchar(450)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "ActiviteId",
                table: "Exercices",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Exercices_AuteurUtilisateurId",
                table: "Exercices",
                column: "AuteurUtilisateurId");

            migrationBuilder.AddForeignKey(
                name: "FK_Activities_Enseignants_AuteurUtilisateurId",
                table: "Activities",
                column: "AuteurUtilisateurId",
                principalTable: "Enseignants",
                principalColumn: "UtilisateurId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Etudiants_AspNetUsers_UtilisateurId",
                table: "Etudiants",
                column: "UtilisateurId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Exercices_Enseignants_AuteurUtilisateurId",
                table: "Exercices",
                column: "AuteurUtilisateurId",
                principalTable: "Enseignants",
                principalColumn: "UtilisateurId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_GroupeCoursEtudiant_LsGroupeCours_GroupeCoursId",
                table: "GroupeCoursEtudiant",
                column: "GroupeCoursId",
                principalTable: "LsGroupeCours",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_LsGroupeCours_Enseignants_EnseignantId",
                table: "LsGroupeCours",
                column: "EnseignantId",
                principalTable: "Enseignants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Notifications_Activities_ActiviteId",
                table: "Notifications",
                column: "ActiviteId",
                principalTable: "Activities",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }
    }
}
