using KeyController.Api.Data;
using KeyController.Api.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KeyController.Api.Controllers;

[Authorize(Roles = Admins)]
public class ActivityController(AppDbContext db) : ApiControllerBase
{
    // Os registos mais recentes primeiro
    [HttpGet]
    public async Task<List<ActivityDto>> GetRecent([FromQuery] int? employeeId, [FromQuery] int take = 100) =>
        await db.ActivityRegistries
            .Where(a => employeeId == null || a.EmployeeId == employeeId)
            .OrderByDescending(a => a.RegistryDate)
            .ThenByDescending(a => a.RegistryId)
            .Take(Math.Clamp(take, 1, 500))
            .Select(a => new ActivityDto(
                a.RegistryId, a.EmployeeId, a.Employee.Name, a.Action, a.Entity, a.RegistryDate, a.Details))
            .ToListAsync();
}
