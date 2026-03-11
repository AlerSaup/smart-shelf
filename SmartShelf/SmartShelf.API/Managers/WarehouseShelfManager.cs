using SmartShelf.API.DTOs;
using SmartShelf.API.Entities;
using SmartShelf.API.Repositories;

namespace SmartShelf.API.Managers;

public class WarehouseShelfManager : IWarehouseShelfManager
{
    private readonly IWarehouseShelfRepository _repository;

    private static readonly HashSet<string> ValidZoneTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "COLD_STORAGE",
        "DRY_STORAGE",
        "SHELF",
        "DISPLAY"
    };

    public WarehouseShelfManager(IWarehouseShelfRepository repository)
    {
        _repository = repository;
    }

    public async Task<WarehouseShelf?> GetByIdAsync(Guid id, string companyId)
    {
        return await _repository.GetByIdAsync(id, companyId);
    }

    public async Task<PagedResponse<WarehouseShelf>> GetByCompanyAsync(
        string companyId, int page, int pageSize, string? search, string? zoneType, string? corridorCode)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 25;
        if (pageSize > 100) pageSize = 100;

        var (data, totalCount) = await _repository.GetByCompanyAsync(companyId, page, pageSize, search, zoneType, corridorCode);

        return new PagedResponse<WarehouseShelf>
        {
            Success = true,
            Data = data,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
            TotalPages = (int)Math.Ceiling((double)totalCount / pageSize)
        };
    }

    public async Task<(bool Success, string? Error, WarehouseShelf? Entity)> CreateAsync(CreateWarehouseShelfDto dto)
    {
        var validationError = ValidateZoneType(dto.ZoneType);
        if (validationError != null)
            return (false, validationError, null);

        if (dto.CurrentOccupancy > dto.Capacity)
            return (false, "Mevcut doluluk, toplam kapasiteden büyük olamaz.", null);

        var exists = await _repository.IsShelfCodeExistsAsync(dto.CompanyId, dto.ShelfCode);
        if (exists)
            return (false, $"'{dto.ShelfCode}' raf kodu bu şirkette zaten mevcut.", null);

        var entity = new WarehouseShelf
        {
            Id = Guid.NewGuid(),
            CompanyId = dto.CompanyId,
            ShelfCode = dto.ShelfCode,
            ShelfName = dto.ShelfName,
            ZoneType = dto.ZoneType.ToUpperInvariant(),
            Capacity = dto.Capacity,
            CurrentOccupancy = dto.CurrentOccupancy,
            IsActive = dto.IsActive,
            IsDeleted = false,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = dto.CreatedBy,
            CorridorCode = dto.CorridorCode,
            RackPosition = dto.RackPosition
        };

        await _repository.CreateAsync(entity);
        return (true, null, entity);
    }

    public async Task<(bool Success, string? Error, WarehouseShelf? Entity)> UpdateAsync(UpdateWarehouseShelfDto dto)
    {
        var existing = await _repository.GetByIdAsync(dto.Id, dto.CompanyId);
        if (existing == null)
            return (false, "Raf bulunamadı.", null);

        if (existing.CompanyId != dto.CompanyId)
            return (false, "FORBIDDEN", null);

        var validationError = ValidateZoneType(dto.ZoneType);
        if (validationError != null)
            return (false, validationError, null);

        if (dto.CurrentOccupancy > dto.Capacity)
            return (false, "Mevcut doluluk, toplam kapasiteden büyük olamaz.", null);

        var codeExists = await _repository.IsShelfCodeExistsAsync(dto.CompanyId, dto.ShelfCode, dto.Id);
        if (codeExists)
            return (false, $"'{dto.ShelfCode}' raf kodu bu şirkette zaten mevcut.", null);

        existing.ShelfCode = dto.ShelfCode;
        existing.ShelfName = dto.ShelfName;
        existing.ZoneType = dto.ZoneType.ToUpperInvariant();
        existing.Capacity = dto.Capacity;
        existing.CurrentOccupancy = dto.CurrentOccupancy;
        existing.IsActive = dto.IsActive;
        existing.CorridorCode = dto.CorridorCode;
        existing.RackPosition = dto.RackPosition;
        existing.UpdatedAt = DateTime.UtcNow;

        await _repository.UpdateAsync(existing);
        return (true, null, existing);
    }

    public async Task<(bool Success, string? Error)> DeleteAsync(DeleteWarehouseShelfDto dto)
    {
        var existing = await _repository.GetByIdAsync(dto.Id, dto.CompanyId);
        if (existing == null)
            return (false, "Raf bulunamadı.");

        if (existing.CompanyId != dto.CompanyId)
            return (false, "FORBIDDEN");

        existing.IsDeleted = true;
        existing.UpdatedAt = DateTime.UtcNow;

        await _repository.UpdateAsync(existing);
        return (true, null);
    }

    public async Task<object> GetSummaryAsync(string companyId)
    {
        var totalCount = await _repository.GetTotalCountAsync(companyId);
        var activeCount = await _repository.GetActiveCountAsync(companyId);
        var averageOccupancy = await _repository.GetAverageOccupancyRateAsync(companyId);

        return new
        {
            TotalCount = totalCount,
            ActiveCount = activeCount,
            AverageOccupancyRate = Math.Round(averageOccupancy, 2)
        };
    }

    private static string? ValidateZoneType(string zoneType)
    {
        if (string.IsNullOrWhiteSpace(zoneType))
            return "ZoneType zorunludur.";

        if (!ValidZoneTypes.Contains(zoneType))
            return $"Geçersiz ZoneType: '{zoneType}'. Geçerli değerler: {string.Join(", ", ValidZoneTypes)}";

        return null;
    }

    public async Task<object> GetZoneDistributionAsync(string companyId)
    {
        var allShelves = await _repository.GetAllActiveAsync(companyId);
        var distribution = allShelves
            .GroupBy(s => s.ZoneType)
            .Select(g => new { ZoneType = g.Key, Count = g.Count() })
            .ToList();
        return distribution;
    }

    public async Task<List<WarehouseShelf>> GetByCorridorAsync(string companyId, string corridorCode)
    {
        return await _repository.GetByCorridorAsync(companyId, corridorCode);
    }

    public async Task<List<string>> GetCorridorsAsync(string companyId)
    {
        return await _repository.GetCorridorsAsync(companyId);
    }

    public async Task<(bool Success, string? Error, WarehouseShelf? Entity)> AssignCorridorAsync(
        Guid id, string companyId, string? corridorCode, int? rackPosition)
    {
        var existing = await _repository.GetByIdAsync(id, companyId);
        if (existing == null)
            return (false, "Raf bulunamadı.", null);

        existing.CorridorCode = corridorCode;
        existing.RackPosition = rackPosition;
        existing.UpdatedAt = DateTime.UtcNow;

        await _repository.UpdateAsync(existing);
        return (true, null, existing);
    }

    public async Task<List<WarehouseShelf>> GetAllActiveAsync(string companyId)
    {
        return await _repository.GetAllActiveAsync(companyId);
    }
}
