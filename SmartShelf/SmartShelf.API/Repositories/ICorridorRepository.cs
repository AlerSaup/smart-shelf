using SmartShelf.API.Entities;

namespace SmartShelf.API.Repositories;

public interface ICorridorRepository
{
    Task<List<Corridor>> GetByCompanyAsync(string companyId);
    Task<Corridor?> GetByCodeAsync(string companyId, string corridorCode);
    Task<bool> ExistsAsync(string companyId, string corridorCode);
    Task<Corridor> CreateAsync(Corridor entity);
    Task UpdateAsync(Corridor entity);
    Task DeleteAsync(Corridor entity);
    Task<Corridor?> GetByIdAsync(Guid id, string companyId);
}
