using System.Security.Claims;
using System.Text;
using KeyController.Api.Data;
using KeyController.Api.DTOs;
using KeyController.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace KeyController.Api.Services;

public class AuthService(AppDbContext db, IConfiguration config)
{
    public const string Issuer = "KeyController.Api";
    private const string CompanyDomain = "@empresa.pt";
    private static readonly TimeSpan TokenLifetime = TimeSpan.FromHours(4);

    // Devolve null sempre que o login não é válido, sem revelar o motivo
    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        var email = request.Email.Trim();
        if (!email.EndsWith(CompanyDomain, StringComparison.OrdinalIgnoreCase))
            return null;

        var employee = await db.Employees.AsNoTracking().FirstOrDefaultAsync(e => e.Email == email);
        if (employee is null || !employee.IsActive || !BCrypt.Net.BCrypt.Verify(request.Password, employee.PasswordHash))
            return null;

        var expiresAt = DateTime.UtcNow.Add(TokenLifetime);
        return new LoginResponse(CreateToken(employee, expiresAt), expiresAt, employee.Name, employee.Role);
    }

    private string CreateToken(Employee employee, DateTime expiresAt)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!));

        return new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = Issuer,
            Audience = Issuer,
            Expires = expiresAt,
            Subject = new ClaimsIdentity(
            [
                new Claim("sub", employee.EmployeeId.ToString()),
                new Claim("name", employee.Name),
                new Claim("role", employee.Role)
            ]),
            SigningCredentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        });
    }
}
