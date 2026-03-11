using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartShelf.API.Migrations
{
    /// <inheritdoc />
    public partial class AddCorridorFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CorridorCode",
                table: "WarehouseShelves",
                type: "nvarchar(10)",
                maxLength: 10,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "RackPosition",
                table: "WarehouseShelves",
                type: "int",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CorridorCode",
                table: "WarehouseShelves");

            migrationBuilder.DropColumn(
                name: "RackPosition",
                table: "WarehouseShelves");
        }
    }
}
