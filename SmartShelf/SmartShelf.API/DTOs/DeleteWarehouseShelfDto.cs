using System.ComponentModel.DataAnnotations;

namespace SmartShelf.API.DTOs;

public class DeleteWarehouseShelfDto
{
    [Required]
    public Guid Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string CompanyId { get; set; } = string.Empty;
}
