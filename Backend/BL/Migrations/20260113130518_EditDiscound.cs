using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BL.Migrations
{
    /// <inheritdoc />
    public partial class EditDiscound : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "IsUsedOnce",
                table: "DiscountCodes",
                newName: "IsUsedOncePerUser");

            migrationBuilder.AddColumn<int>(
                name: "CurrentUsageCount",
                table: "DiscountCodes",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "UsageLimit",
                table: "DiscountCodes",
                type: "int",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CurrentUsageCount",
                table: "DiscountCodes");

            migrationBuilder.DropColumn(
                name: "UsageLimit",
                table: "DiscountCodes");

            migrationBuilder.RenameColumn(
                name: "IsUsedOncePerUser",
                table: "DiscountCodes",
                newName: "IsUsedOnce");
        }
    }
}
