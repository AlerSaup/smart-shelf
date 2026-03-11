using SmartShelf.API.Entities;

namespace SmartShelf.API.Repositories;

public interface IWarehouseShelfRepository
{
    Task<WarehouseShelf?> GetByIdAsync(Guid id, string companyId);
    Task<(List<WarehouseShelf> Data, int TotalCount)> GetByCompanyAsync(
        string companyId, int page, int pageSize, string? search, string? zoneType, string? corridorCode);
    Task<bool> IsShelfCodeExistsAsync(string companyId, string shelfCode, Guid? excludeId = null);
    Task<WarehouseShelf> CreateAsync(WarehouseShelf entity);
    Task UpdateAsync(WarehouseShelf entity);
    Task<int> GetActiveCountAsync(string companyId);
    Task<int> GetTotalCountAsync(string companyId);
    Task<decimal> GetAverageOccupancyRateAsync(string companyId);
    Task<List<WarehouseShelf>> GetByCorridorAsync(string companyId, string corridorCode);
    Task<List<string>> GetCorridorsAsync(string companyId);
    Task<List<WarehouseShelf>> GetAllActiveAsync(string companyId);
}
