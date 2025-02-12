using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ProjetSynthese.Server.Migrations
{
    /// <inheritdoc />
    public partial class onetoone_RappelActiviteNotification : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "NotificationId",
                table: "RappelsActivite",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_RappelsActivite_NotificationId",
                table: "RappelsActivite",
                column: "NotificationId",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_RappelsActivite_Notifications_NotificationId",
                table: "RappelsActivite",
                column: "NotificationId",
                principalTable: "Notifications",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_RappelsActivite_Notifications_NotificationId",
                table: "RappelsActivite");

            migrationBuilder.DropIndex(
                name: "IX_RappelsActivite_NotificationId",
                table: "RappelsActivite");

            migrationBuilder.DropColumn(
                name: "NotificationId",
                table: "RappelsActivite");
        }
    }
}
