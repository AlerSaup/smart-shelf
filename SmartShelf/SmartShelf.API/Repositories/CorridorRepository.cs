using Microsoft.EntityFrameworkCore;
using SmartShelf.API.Data;
using SmartShelf.API.Entities;

namespace SmartShelf.API.Repositories;

public class CorridorRepository : ICorridorRepository
{
    private readonly SmartShelfDbContext _context;

    public CorridorRepository(SmartShelfDbContext context)
    {
        _context = context;
    }

    public async Task<List<Corridor>> GetByCompanyAsync(string companyId)
    {
        return await _context.Corridors
            .Where(c => c.CompanyId == companyId && !c.IsDeleted)
            .OrderBy(c => c.CorridorCode)
            .ToListAsync();
    }

    public async Task<Corridor?> GetByCodeAsync(string companyId, string corridorCode)
    {
        return await _context.Corridors
            .FirstOrDefaultAsync(c => c.CompanyId == companyId
                                   && c.CorridorCode == corridorCode
                                   && !c.IsDeleted);
    }

    public async Task<bool> ExistsAsync(string companyId, string corridorCode)
    {
        return await _context.Corridors
            .AnyAsync(c => c.CompanyId == companyId
                        && c.CorridorCode == corridorCode
                        && !c.IsDeleted);
    }

    public async Task<Corridor> CreateAsync(Corridor entity)
    {
        _context.Corridors.Add(entity);
        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task UpdateAsync(Corridor entity)
    {
        _context.Entry(entity).State = EntityState.Modified;
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(Corridor entity)
    {
        entity.IsDeleted = true;
        entity.UpdatedAt = DateTime.UtcNow;
        _context.Entry(entity).State = EntityState.Modified;
        await _context.SaveChangesAsync();
    }

    public async Task<Corridor?> GetByIdAsync(Guid id, string companyId)
    {
        return await _context.Corridors
            .FirstOrDefaultAsync(c => c.Id == id
                                   && c.CompanyId == companyId
                                   && !c.IsDeleted);
    }
}
