using SmartShelf.API.DTOs;
using SmartShelf.API.Entities;
using SmartShelf.API.Repositories;

namespace SmartShelf.API.Managers;

public class CorridorManager : ICorridorManager
{
    private readonly ICorridorRepository _repository;

    public CorridorManager(ICorridorRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<Corridor>> GetByCompanyAsync(string companyId)
    {
        return await _repository.GetByCompanyAsync(companyId);
    }

    public async Task<Corridor> CreateAsync(CreateCorridorDto dto)
    {
        var exists = await _repository.ExistsAsync(dto.CompanyId, dto.CorridorCode);
        if (exists)
            throw new InvalidOperationException($"'{dto.CorridorCode}' koridoru zaten mevcut.");

        var entity = new Corridor
        {
            Id = Guid.NewGuid(),
            CompanyId = dto.CompanyId,
            CorridorCode = dto.CorridorCode.ToUpper(),
            Description = dto.Description,
            CreatedAt = DateTime.UtcNow
        };

        return await _repository.CreateAsync(entity);
    }

    public async Task<(bool Success, string? Error, Corridor? Entity)> UpdateAsync(UpdateCorridorDto dto)
    {
        var existing = await _repository.GetByIdAsync(dto.Id, dto.CompanyId);
        if (existing == null)
            return (false, "Koridor bulunamadı.", null);

        if (dto.CorridorCode.ToUpper() != existing.CorridorCode)
        {
            var codeExists = await _repository.ExistsAsync(dto.CompanyId, dto.CorridorCode);
            if (codeExists)
                return (false, $"'{dto.CorridorCode}' koridor kodu bu şirkette zaten mevcut.", null);
        }

        existing.CorridorCode = dto.CorridorCode.ToUpper();
        existing.Description = dto.Description;
        existing.UpdatedAt = DateTime.UtcNow;

        await _repository.UpdateAsync(existing);
        return (true, null, existing);
    }

    public async Task DeleteAsync(DeleteCorridorDto dto)
    {
        var entity = await _repository.GetByIdAsync(dto.Id, dto.CompanyId);

        if (entity == null)
            throw new KeyNotFoundException("Koridor bulunamadı.");

        await _repository.DeleteAsync(entity);
    }
}
