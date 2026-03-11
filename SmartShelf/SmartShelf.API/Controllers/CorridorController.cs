using Microsoft.AspNetCore.Mvc;
using SmartShelf.API.DTOs;
using SmartShelf.API.Managers;

namespace SmartShelf.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CorridorController : ControllerBase
{
    private readonly ICorridorManager _manager;

    public CorridorController(ICorridorManager manager)
    {
        _manager = manager;
    }

    [HttpGet("{companyId}")]
    public async Task<IActionResult> GetByCompany(string companyId)
    {
        if (string.IsNullOrWhiteSpace(companyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var corridors = await _manager.GetByCompanyAsync(companyId);
        return Ok(new { Success = true, Data = corridors });
    }

    [HttpPost("create")]
    public async Task<IActionResult> Create([FromBody] CreateCorridorDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new { Success = false, Message = "Geçersiz veri." });

        if (string.IsNullOrWhiteSpace(dto.CompanyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        try
        {
            var corridor = await _manager.CreateAsync(dto);
            return Ok(new { Success = true, Data = corridor });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { Success = false, Message = ex.Message });
        }
    }

    [HttpPost("delete")]
    public async Task<IActionResult> Delete([FromBody] DeleteCorridorDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new { Success = false, Message = "Geçersiz veri." });

        if (string.IsNullOrWhiteSpace(dto.CompanyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        try
        {
            await _manager.DeleteAsync(dto);
            return Ok(new { Success = true, Message = "Koridor silindi." });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { Success = false, Message = ex.Message });
        }
    }

    [HttpPost("update")]
    public async Task<IActionResult> Update([FromBody] UpdateCorridorDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new { Success = false, Message = "Geçersiz veri." });

        if (string.IsNullOrWhiteSpace(dto.CompanyId))
            return BadRequest(new { Success = false, Message = "CompanyId zorunludur." });

        var (success, error, entity) = await _manager.UpdateAsync(dto);

        if (!success)
        {
            if (error == "Koridor bulunamadı.")
                return NotFound(new { Success = false, Message = error });
            return BadRequest(new { Success = false, Message = error });
        }

        return Ok(new { Success = true, Data = entity });
    }
}
