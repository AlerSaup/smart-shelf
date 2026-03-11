using System.ComponentModel.DataAnnotations;

namespace SmartShelf.API.DTOs;

public class CreateCorridorDto
{
    [Required]
    [MaxLength(100)]
    public string CompanyId { get; set; } = string.Empty;

    [Required]
    [MaxLength(10)]
    public string CorridorCode { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? Description { get; set; }
}
