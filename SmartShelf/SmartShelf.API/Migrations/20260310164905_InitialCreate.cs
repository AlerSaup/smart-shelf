using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartShelf.API.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "WarehouseShelves",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    ShelfCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    ShelfName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    ZoneType = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Capacity = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CurrentOccupancy = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedBy = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WarehouseShelves", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_WarehouseShelves_CompanyId",
                table: "WarehouseShelves",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_WarehouseShelves_CompanyId_ShelfCode",
                table: "WarehouseShelves",
                columns: new[] { "CompanyId", "ShelfCode" },
                unique: true,
                filter: "[IsDeleted] = 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "WarehouseShelves");
        }
    }
}
