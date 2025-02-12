using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ProjetSynthese.Server.Migrations
{
    /// <inheritdoc />
    public partial class fixexerciceauteur : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Exercices_Enseignants_AuteurId",
                table: "Exercices");

            migrationBuilder.DropIndex(
                name: "IX_Exercices_AuteurId",
                table: "Exercices");

            migrationBuilder.DropColumn(
                name: "AuteurId",
                table: "Exercices");

            migrationBuilder.AlterColumn<string>(
                name: "AuteurUtilisateurId",
                table: "Exercices",
                type: "nvarchar(450)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Exercices_AuteurUtilisateurId",
                table: "Exercices",
                column: "AuteurUtilisateurId");

            migrationBuilder.AddForeignKey(
                name: "FK_Exercices_Enseignants_AuteurUtilisateurId",
                table: "Exercices",
                column: "AuteurUtilisateurId",
                principalTable: "Enseignants",
                principalColumn: "UtilisateurId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Exercices_Enseignants_AuteurUtilisateurId",
                table: "Exercices");

            migrationBuilder.DropIndex(
                name: "IX_Exercices_AuteurUtilisateurId",
                table: "Exercices");

            migrationBuilder.AlterColumn<string>(
                name: "AuteurUtilisateurId",
                table: "Exercices",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)",
                oldNullable: true);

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
                name: "FK_Exercices_Enseignants_AuteurId",
                table: "Exercices",
                column: "AuteurId",
                principalTable: "Enseignants",
                principalColumn: "Id");
        }
    }
}
