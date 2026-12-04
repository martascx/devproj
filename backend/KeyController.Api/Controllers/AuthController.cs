using KeyController.Api.DTOs;
using KeyController.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace KeyController.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AuthService auth) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request)
    {
        var response = await auth.LoginAsync(request);
        return response is null
            ? Unauthorized(new { message = "Email ou password inválidos." })
            : response;
    }
}
