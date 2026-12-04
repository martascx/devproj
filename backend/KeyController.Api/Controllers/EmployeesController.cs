using KeyController.Api.Data;
using KeyController.Api.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KeyController.Api.Controllers;

[Authorize(Roles = Admins)]
public class EmployeesController(AppDbContext db) : ApiControllerBase
{
    [HttpGet]
    public async Task<List<EmployeeDto>> GetAll() =>
        await db.Employees
            .OrderBy(e => e.Name)
            .Select(e => new EmployeeDto(e.EmployeeId, e.Name, e.Email, e.Role, e.Department, e.IsActive))
            .ToListAsync();
}
