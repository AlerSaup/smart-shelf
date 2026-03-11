using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartShelf.API.Entities;

public class WarehouseShelf
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string CompanyId { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string ShelfCode { get; set; } = string.Empty;

    [MaxLength(200)]
    public string ShelfName { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    public string ZoneType { get; set; } = string.Empty;

    [Column(TypeName = "decimal(18,2)")]
    public decimal Capacity { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal CurrentOccupancy { get; set; }

    [MaxLength(10)]
    public string? CorridorCode { get; set; }

    public int? RackPosition { get; set; }

    public bool IsActive { get; set; } = true;

    public bool IsDeleted { get; set; } = false;

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    [MaxLength(200)]
    public string? CreatedBy { get; set; }
}
