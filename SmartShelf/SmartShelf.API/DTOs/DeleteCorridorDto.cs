using System.ComponentModel.DataAnnotations;

namespace SmartShelf.API.DTOs;

public class DeleteCorridorDto
{
    [Required]
    public Guid Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string CompanyId { get; set; } = string.Empty;
}
