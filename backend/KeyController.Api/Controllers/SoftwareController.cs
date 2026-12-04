using KeyController.Api.Data;
using KeyController.Api.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KeyController.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class SoftwareController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<SoftwareDto>>> GetAll() =>
        await db.Softwares
            .OrderBy(s => s.Name)
            .Select(s => new SoftwareDto(s.SoftwareId, s.Name, s.Version, s.Category, s.Company))
            .ToListAsync();
}
