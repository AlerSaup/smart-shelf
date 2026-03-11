using SmartShelf.API.DTOs;
using SmartShelf.API.Entities;

namespace SmartShelf.API.Managers;

public interface ICorridorManager
{
    Task<List<Corridor>> GetByCompanyAsync(string companyId);
    Task<Corridor> CreateAsync(CreateCorridorDto dto);
    Task<(bool Success, string? Error, Corridor? Entity)> UpdateAsync(UpdateCorridorDto dto);
    Task DeleteAsync(DeleteCorridorDto dto);
}
