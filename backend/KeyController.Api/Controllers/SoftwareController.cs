using System.ComponentModel.DataAnnotations;
using KeyController.Api.Data;
using KeyController.Api.DTOs;
using KeyController.Api.Models;
using KeyController.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KeyController.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SoftwareController(AppDbContext db) : ControllerBase
{
    private int CurrentUserId => int.Parse(User.FindFirst("sub")!.Value);

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var softwares = await db.Softwares
            .AsNoTracking()
            .OrderBy(s => s.Name)
            .Select(s => new SoftwareDto(s.SoftwareId, s.Name, s.Version, s.Category, s.Company))
            .ToListAsync();

        return Ok(softwares);
    }

    [HttpPost]
    [Authorize(Roles = "Administrator,Superadministrator")]
    public async Task<IActionResult> Create([FromBody] CreateSoftwareDto dto)
    {
        var software = new Software
        {
            Name = dto.Name,
            Version = dto.Version,
            Category = dto.Category,
            Company = dto.Company
        };

        db.Softwares.Add(software);
        db.Log(CurrentUserId, "Create", "Software", $"Adicionou o software {software.Name}.");
        await db.SaveChangesAsync();

        return Ok(new SoftwareDto(software.SoftwareId, software.Name, software.Version, software.Category, software.Company));
    }
}

// Tamanhos iguais aos das colunas da tabela Software
public record CreateSoftwareDto(
    [Required, StringLength(50)] string Name,
    [StringLength(10)] string? Version,
    [Required, StringLength(20)] string Category,
    [Required, StringLength(20)] string Company);