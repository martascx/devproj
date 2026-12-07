using KeyController.Api.DTOs;
using KeyController.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace KeyController.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AuthService authService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var response = await authService.LoginAsync(request);
        if (response is null)
            return Unauthorized(new { message = "Credenciais inválidas ou conta inativa." });

        return Ok(response);
    }
}