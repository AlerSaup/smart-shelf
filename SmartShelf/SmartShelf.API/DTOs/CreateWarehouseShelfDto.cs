using System.ComponentModel.DataAnnotations;

namespace SmartShelf.API.DTOs;

public class CreateWarehouseShelfDto
{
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

    public decimal Capacity { get; set; }

    public decimal CurrentOccupancy { get; set; }

    [MaxLength(10)]
    public string? CorridorCode { get; set; }

    public int? RackPosition { get; set; }

    public bool IsActive { get; set; } = true;

    [MaxLength(200)]
    public string? CreatedBy { get; set; }
}
