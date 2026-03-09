using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BL.Migrations
{
    /// <inheritdoc />
    public partial class addOrderVerifier : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "OrderVerifierId",
                table: "Orders",
                type: "nvarchar(450)",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Orders_OrderVerifierId",
                table: "Orders",
                column: "OrderVerifierId");

            migrationBuilder.AddForeignKey(
                name: "FK_Orders_AspNetUsers_OrderVerifierId",
                table: "Orders",
                column: "OrderVerifierId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Orders_AspNetUsers_OrderVerifierId",
                table: "Orders");

            migrationBuilder.DropIndex(
                name: "IX_Orders_OrderVerifierId",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "OrderVerifierId",
                table: "Orders");
        }
    }
}
