using Microsoft.AspNetCore.Mvc;
using SmartShelf.API.DTOs;
using SmartShelf.API.Managers;

namespace SmartShelf.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WarehouseShelfController : ControllerBase
{
    private readonly IWarehouseShelfManager _manager;

    public WarehouseShelfController(IWarehouseShelfManager manager)
    {
        _manager = manager;
    }

    [HttpGet("by-company/{companyId}")]
    public async Task<IActionResult> GetByCompany(
        string companyId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 25,
        [FromQuery] string? search = null,
        [FromQuery] string? zoneType = null,
        [FromQuery] string? corridorCode = null)
    {
        if (string.IsNullOrWhiteSpace(companyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var result = await _manager.GetByCompanyAsync(companyId, page, pageSize, search, zoneType, corridorCode);
        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id, [FromQuery] string companyId)
    {
        if (string.IsNullOrWhiteSpace(companyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var entity = await _manager.GetByIdAsync(id, companyId);

        if (entity == null)
            return NotFound(new { Success = false, Message = "Raf bulunamadı." });

        if (entity.CompanyId != companyId)
            return Forbid();

        return Ok(new { Success = true, Data = entity });
    }

    [HttpGet("summary/{companyId}")]
    public async Task<IActionResult> GetSummary(string companyId)
    {
        if (string.IsNullOrWhiteSpace(companyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var summary = await _manager.GetSummaryAsync(companyId);
        return Ok(new { Success = true, Data = summary });
    }

    [HttpPost("create")]
    public async Task<IActionResult> Create([FromBody] CreateWarehouseShelfDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.CompanyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var (success, error, entity) = await _manager.CreateAsync(dto);

        if (!success)
            return BadRequest(new { Success = false, Message = error });

        return Ok(new { Success = true, Data = entity });
    }

    [HttpPost("update")]
    public async Task<IActionResult> Update([FromBody] UpdateWarehouseShelfDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.CompanyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var (success, error, entity) = await _manager.UpdateAsync(dto);

        if (!success)
        {
            if (error == "FORBIDDEN")
                return Forbid();

            if (error == "Raf bulunamadı.")
                return NotFound(new { Success = false, Message = error });

            return BadRequest(new { Success = false, Message = error });
        }

        return Ok(new { Success = true, Data = entity });
    }

    [HttpPost("delete")]
    public async Task<IActionResult> Delete([FromBody] DeleteWarehouseShelfDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.CompanyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var (success, error) = await _manager.DeleteAsync(dto);

        if (!success)
        {
            if (error == "FORBIDDEN")
                return Forbid();

            if (error == "Raf bulunamadı.")
                return NotFound(new { Success = false, Message = error });

            return BadRequest(new { Success = false, Message = error });
        }

        return Ok(new { Success = true, Message = "Raf başarıyla silindi." });
    }

    [HttpGet("zone-distribution/{companyId}")]
    public async Task<IActionResult> GetZoneDistribution(string companyId)
    {
        if (string.IsNullOrWhiteSpace(companyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var data = await _manager.GetZoneDistributionAsync(companyId);
        return Ok(new { Success = true, Data = data });
    }

    [HttpGet("corridors/{companyId}")]
    public async Task<IActionResult> GetCorridors(string companyId)
    {
        if (string.IsNullOrWhiteSpace(companyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var corridors = await _manager.GetCorridorsAsync(companyId);
        return Ok(new { Success = true, Data = corridors });
    }

    [HttpGet("by-corridor/{companyId}/{corridorCode}")]
    public async Task<IActionResult> GetByCorridor(string companyId, string corridorCode)
    {
        if (string.IsNullOrWhiteSpace(companyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var shelves = await _manager.GetByCorridorAsync(companyId, corridorCode);
        return Ok(new { Success = true, Data = shelves });
    }

    [HttpPost("assign-corridor")]
    public async Task<IActionResult> AssignCorridor([FromBody] AssignCorridorDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.CompanyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var (success, error, entity) = await _manager.AssignCorridorAsync(
            dto.Id, dto.CompanyId, dto.CorridorCode, dto.RackPosition);

        if (!success)
            return BadRequest(new { Success = false, Message = error });

        return Ok(new { Success = true, Data = entity });
    }

    [HttpGet("all-active/{companyId}")]
    public async Task<IActionResult> GetAllActive(string companyId)
    {
        if (string.IsNullOrWhiteSpace(companyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var shelves = await _manager.GetAllActiveAsync(companyId);
        return Ok(new { Success = true, Data = shelves });
    }
}
