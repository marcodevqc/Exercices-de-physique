using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ProjetSynthese.Server.Migrations
{
    /// <inheritdoc />
    public partial class notificationEtudiantEnseignant : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Etudiants_AspNetUsers_UtilisateurId",
                table: "Etudiants");

            migrationBuilder.AddColumn<int>(
                name: "EnseignantId",
                table: "Notifications",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "EtudiantId",
                table: "Notifications",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Lien",
                table: "Notifications",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "Vu",
                table: "Notifications",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_EnseignantId",
                table: "Notifications",
                column: "EnseignantId");

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_EtudiantId",
                table: "Notifications",
                column: "EtudiantId");

            migrationBuilder.AddForeignKey(
                name: "FK_Etudiants_AspNetUsers_UtilisateurId",
                table: "Etudiants",
                column: "UtilisateurId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Notifications_Enseignants_EnseignantId",
                table: "Notifications",
                column: "EnseignantId",
                principalTable: "Enseignants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Notifications_Etudiants_EtudiantId",
                table: "Notifications",
                column: "EtudiantId",
                principalTable: "Etudiants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Etudiants_AspNetUsers_UtilisateurId",
                table: "Etudiants");

            migrationBuilder.DropForeignKey(
                name: "FK_Notifications_Enseignants_EnseignantId",
                table: "Notifications");

            migrationBuilder.DropForeignKey(
                name: "FK_Notifications_Etudiants_EtudiantId",
                table: "Notifications");

            migrationBuilder.DropIndex(
                name: "IX_Notifications_EnseignantId",
                table: "Notifications");

            migrationBuilder.DropIndex(
                name: "IX_Notifications_EtudiantId",
                table: "Notifications");

            migrationBuilder.DropColumn(
                name: "EnseignantId",
                table: "Notifications");

            migrationBuilder.DropColumn(
                name: "EtudiantId",
                table: "Notifications");

            migrationBuilder.DropColumn(
                name: "Lien",
                table: "Notifications");

            migrationBuilder.DropColumn(
                name: "Vu",
                table: "Notifications");

            migrationBuilder.AddForeignKey(
                name: "FK_Etudiants_AspNetUsers_UtilisateurId",
                table: "Etudiants",
                column: "UtilisateurId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
