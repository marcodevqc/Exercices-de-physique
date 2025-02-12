using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ProjetSynthese.Server.Migrations
{
    /// <inheritdoc />
    public partial class utilisateuridnullableRappelActivite : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_RappelsActivite_Etudiants_UtilisateurId",
                table: "RappelsActivite");

            migrationBuilder.AlterColumn<int>(
                name: "UtilisateurId",
                table: "RappelsActivite",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddForeignKey(
                name: "FK_RappelsActivite_Etudiants_UtilisateurId",
                table: "RappelsActivite",
                column: "UtilisateurId",
                principalTable: "Etudiants",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_RappelsActivite_Etudiants_UtilisateurId",
                table: "RappelsActivite");

            migrationBuilder.AlterColumn<int>(
                name: "UtilisateurId",
                table: "RappelsActivite",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_RappelsActivite_Etudiants_UtilisateurId",
                table: "RappelsActivite",
                column: "UtilisateurId",
                principalTable: "Etudiants",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
