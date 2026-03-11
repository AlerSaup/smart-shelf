using SmartShelf.API.DTOs;
using SmartShelf.API.Entities;

namespace SmartShelf.API.Managers;

public interface IWarehouseShelfManager
{
    Task<WarehouseShelf?> GetByIdAsync(Guid id, string companyId);
    Task<PagedResponse<WarehouseShelf>> GetByCompanyAsync(
        string companyId, int page, int pageSize, string? search, string? zoneType, string? corridorCode);
    Task<(bool Success, string? Error, WarehouseShelf? Entity)> CreateAsync(CreateWarehouseShelfDto dto);
    Task<(bool Success, string? Error, WarehouseShelf? Entity)> UpdateAsync(UpdateWarehouseShelfDto dto);
    Task<(bool Success, string? Error)> DeleteAsync(DeleteWarehouseShelfDto dto);
    Task<object> GetSummaryAsync(string companyId);
    Task<object> GetZoneDistributionAsync(string companyId);
    Task<List<WarehouseShelf>> GetByCorridorAsync(string companyId, string corridorCode);
    Task<List<string>> GetCorridorsAsync(string companyId);
    Task<(bool Success, string? Error, WarehouseShelf? Entity)> AssignCorridorAsync(Guid id, string companyId, string? corridorCode, int? rackPosition);
    Task<List<WarehouseShelf>> GetAllActiveAsync(string companyId);
}
