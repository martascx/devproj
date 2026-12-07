using KeyController.Api.DTOs;
using KeyController.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KeyController.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LicensesController(LicenseService licenseService) : ControllerBase
{
    private int CurrentUserId => int.Parse(User.FindFirst("sub")!.Value);

    [HttpGet("my")]
    public async Task<IActionResult> GetMyLicenses() =>
        Ok(await licenseService.GetActiveAsync(CurrentUserId));

    // Admin consulta para atribuir; Superadmin consulta para gerir reposição de stock
    [HttpGet]
    [Authorize(Roles = "Administrator,Superadministrator")]
    public async Task<IActionResult> GetStock() =>
        Ok(await licenseService.GetStockAsync());

    // Operação diária exclusiva do Administrador
    [HttpGet("assigned")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> GetAllAssigned() =>
        Ok(await licenseService.GetAllAssignedAsync());

    [HttpPut("assigned/{id:int}/revoke")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> Revoke(int id)
    {
        var result = await licenseService.RevokeAsync(id, CurrentUserId);
        return result.Error is null
            ? StatusCode(result.StatusCode, new { id = result.Id })
            : StatusCode(result.StatusCode, new { message = result.Error });
    }

    // Reposição de stock exclusiva do Superadministrador
    [HttpPost]
    [Authorize(Roles = "Superadministrator")]
    public async Task<IActionResult> CreateBatch([FromBody] CreateLicenseBatchDto dto)
    {
        var result = await licenseService.CreateBatchAsync(CurrentUserId, dto);
        return result.Error is null
            ? StatusCode(result.StatusCode, new { id = result.Id })
            : StatusCode(result.StatusCode, new { message = result.Error });
    }
}