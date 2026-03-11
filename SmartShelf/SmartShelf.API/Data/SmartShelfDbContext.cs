using Microsoft.EntityFrameworkCore;
using SmartShelf.API.Entities;

namespace SmartShelf.API.Data;

public class SmartShelfDbContext : DbContext
{
    public SmartShelfDbContext(DbContextOptions<SmartShelfDbContext> options) : base(options)
    {
    }

    public DbSet<WarehouseShelf> WarehouseShelves { get; set; }
    public DbSet<Corridor> Corridors { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<WarehouseShelf>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.ShelfCode })
                  .IsUnique()
                  .HasFilter("[IsDeleted] = 0");

            entity.HasIndex(e => e.CompanyId);
        });

        modelBuilder.Entity<Corridor>(entity =>
        {
            entity.HasIndex(e => new { e.CompanyId, e.CorridorCode })
                  .IsUnique()
                  .HasFilter("[IsDeleted] = 0");

            entity.HasIndex(e => e.CompanyId);
        });
    }
}
