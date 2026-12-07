using KeyController.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KeyController.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Superadministrator")]
public class AdminController(AdminService adminService) : ControllerBase
{
    [HttpGet("metrics")]
    public async Task<IActionResult> GetMetrics() =>
        Ok(await adminService.GetMetricsAsync());

    [HttpGet("employees")]
    public async Task<IActionResult> GetEmployees() =>
        Ok(await adminService.GetEmployeesAsync());

    [HttpGet("activity")]
    public async Task<IActionResult> GetActivity([FromQuery] string? entity = null) =>
        Ok(await adminService.GetActivityAsync(entity));
}