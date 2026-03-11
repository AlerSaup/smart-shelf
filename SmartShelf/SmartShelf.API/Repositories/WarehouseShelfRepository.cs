using Microsoft.EntityFrameworkCore;
using SmartShelf.API.Data;
using SmartShelf.API.Entities;

namespace SmartShelf.API.Repositories;

public class WarehouseShelfRepository : IWarehouseShelfRepository
{
    private readonly SmartShelfDbContext _context;

    public WarehouseShelfRepository(SmartShelfDbContext context)
    {
        _context = context;
    }

    public async Task<WarehouseShelf?> GetByIdAsync(Guid id, string companyId)
    {
        return await _context.WarehouseShelves
            .FirstOrDefaultAsync(s => s.Id == id && s.CompanyId == companyId && !s.IsDeleted);
    }

    public async Task<(List<WarehouseShelf> Data, int TotalCount)> GetByCompanyAsync(
        string companyId, int page, int pageSize, string? search, string? zoneType, string? corridorCode)
    {
        var query = _context.WarehouseShelves
            .Where(s => s.CompanyId == companyId && !s.IsDeleted);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchLower = search.Trim().ToLower();
            query = query.Where(s =>
                s.ShelfCode.ToLower().Contains(searchLower) ||
                s.ShelfName.ToLower().Contains(searchLower));
        }

        if (!string.IsNullOrWhiteSpace(zoneType))
        {
            query = query.Where(s => s.ZoneType == zoneType);
        }

        if (!string.IsNullOrWhiteSpace(corridorCode))
        {
            if (corridorCode == "__NONE__")
                query = query.Where(s => s.CorridorCode == null);
            else
                query = query.Where(s => s.CorridorCode == corridorCode);
        }

        var totalCount = await query.CountAsync();

        var data = await query
            .OrderByDescending(s => s.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (data, totalCount);
    }

    public async Task<bool> IsShelfCodeExistsAsync(string companyId, string shelfCode, Guid? excludeId = null)
    {
        var query = _context.WarehouseShelves
            .Where(s => s.CompanyId == companyId && s.ShelfCode == shelfCode && !s.IsDeleted);

        if (excludeId.HasValue)
        {
            query = query.Where(s => s.Id != excludeId.Value);
        }

        return await query.AnyAsync();
    }

    public async Task<WarehouseShelf> CreateAsync(WarehouseShelf entity)
    {
        await _context.WarehouseShelves.AddAsync(entity);
        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task UpdateAsync(WarehouseShelf entity)
    {
        _context.Entry(entity).State = EntityState.Modified;
        await _context.SaveChangesAsync();
    }

    public async Task<int> GetActiveCountAsync(string companyId)
    {
        return await _context.WarehouseShelves
            .CountAsync(s => s.CompanyId == companyId && !s.IsDeleted && s.IsActive);
    }

    public async Task<int> GetTotalCountAsync(string companyId)
    {
        return await _context.WarehouseShelves
            .CountAsync(s => s.CompanyId == companyId && !s.IsDeleted);
    }

    public async Task<decimal> GetAverageOccupancyRateAsync(string companyId)
    {
        var shelves = await _context.WarehouseShelves
            .Where(s => s.CompanyId == companyId && !s.IsDeleted && s.Capacity > 0)
            .Select(s => new { s.CurrentOccupancy, s.Capacity })
            .ToListAsync();

        if (shelves.Count == 0)
            return 0;

        return shelves.Average(s => (s.CurrentOccupancy / s.Capacity) * 100);
    }

    public async Task<List<WarehouseShelf>> GetByCorridorAsync(string companyId, string corridorCode)
    {
        return await _context.WarehouseShelves
            .Where(s => s.CompanyId == companyId && !s.IsDeleted && s.CorridorCode == corridorCode)
            .OrderBy(s => s.RackPosition)
            .ToListAsync();
    }

    public async Task<List<string>> GetCorridorsAsync(string companyId)
    {
        return await _context.WarehouseShelves
            .Where(s => s.CompanyId == companyId && !s.IsDeleted && s.CorridorCode != null)
            .Select(s => s.CorridorCode!)
            .Distinct()
            .OrderBy(c => c)
            .ToListAsync();
    }

    public async Task<List<WarehouseShelf>> GetAllActiveAsync(string companyId)
    {
        return await _context.WarehouseShelves
            .Where(s => s.CompanyId == companyId && !s.IsDeleted)
            .OrderBy(s => s.ShelfCode)
            .ToListAsync();
    }
}
