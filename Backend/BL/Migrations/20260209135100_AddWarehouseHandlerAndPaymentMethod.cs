using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BL.Migrations
{
    /// <inheritdoc />
    public partial class AddWarehouseHandlerAndPaymentMethod : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "PaymentMethod",
                table: "Orders",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "WarehouseHandlerId",
                table: "Orders",
                type: "nvarchar(450)",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Orders_WarehouseHandlerId",
                table: "Orders",
                column: "WarehouseHandlerId");

            migrationBuilder.AddForeignKey(
                name: "FK_Orders_AspNetUsers_WarehouseHandlerId",
                table: "Orders",
                column: "WarehouseHandlerId",
                principalTable: "AspNetUsers",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Orders_AspNetUsers_WarehouseHandlerId",
                table: "Orders");

            migrationBuilder.DropIndex(
                name: "IX_Orders_WarehouseHandlerId",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "PaymentMethod",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "WarehouseHandlerId",
                table: "Orders");
        }
    }
}
