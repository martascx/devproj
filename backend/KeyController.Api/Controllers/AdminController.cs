using KeyController.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KeyController.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Superadministrator")]
public class AdminController(AdminService adminService) : ApiControllerBase
{
    [HttpGet("metrics")]
    public async Task<IActionResult> GetMetrics() =>
        Ok(await adminService.GetMetricsAsync());

    [HttpGet("employees")]
    public async Task<IActionResult> GetEmployees() =>
        Ok(await adminService.GetEmployeesAsync());

    [HttpPut("employees/{id:int}/deactivate")]
    public async Task<IActionResult> Deactivate(int id) =>
        FromResult(await adminService.SetEmployeeActiveAsync(id, false, CurrentEmployeeId));

    [HttpPut("employees/{id:int}/activate")]
    public async Task<IActionResult> Activate(int id) =>
        FromResult(await adminService.SetEmployeeActiveAsync(id, true, CurrentEmployeeId));

    [HttpGet("activity")]
    public async Task<IActionResult> GetActivity([FromQuery] string? entity = null) =>
        Ok(await adminService.GetActivityAsync(entity));
}