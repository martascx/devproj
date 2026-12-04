using System.ComponentModel.DataAnnotations;

namespace KeyController.Api.DTOs;

public record LoginRequest([Required] string Email, [Required] string Password);

public record LoginResponse(string Token, DateTime ExpiresAt, string Name, string Role);
