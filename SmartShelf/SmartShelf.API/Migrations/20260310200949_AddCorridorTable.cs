using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartShelf.API.Migrations
{
    /// <inheritdoc />
    public partial class AddCorridorTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Corridors",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    CorridorCode = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Corridors", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Corridors_CompanyId",
                table: "Corridors",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Corridors_CompanyId_CorridorCode",
                table: "Corridors",
                columns: new[] { "CompanyId", "CorridorCode" },
                unique: true,
                filter: "[IsDeleted] = 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Corridors");
        }
    }
}
