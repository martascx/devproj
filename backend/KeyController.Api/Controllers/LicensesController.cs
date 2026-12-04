using KeyController.Api.DTOs;
using KeyController.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KeyController.Api.Controllers;

public class LicensesController(LicenseService licenses) : ApiControllerBase
{
    [HttpGet("mine")]
    public async Task<List<MyLicenseDto>> GetMine() =>
        await licenses.GetActiveAsync(CurrentEmployeeId);

    [HttpPost("{id:int}/revoke")]
    [Authorize(Roles = Admins)]
    public async Task<IActionResult> Revoke(int id) =>
        FromResult(await licenses.RevokeAsync(id, CurrentEmployeeId));
}
