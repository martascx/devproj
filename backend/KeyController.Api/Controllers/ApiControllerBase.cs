using KeyController.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KeyController.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public abstract class ApiControllerBase : ControllerBase
{
    protected const string Admins = "Administrator,Superadministrator";

    // O utilizador é sempre o do token, nunca um ID enviado no pedido
    protected int CurrentEmployeeId => int.Parse(User.FindFirst("sub")!.Value);

    protected IActionResult FromResult(ServiceResult result) =>
        result.Error is null
            ? Ok(new { id = result.Id })
            : StatusCode(result.StatusCode, new { message = result.Error });
}
