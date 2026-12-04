namespace KeyController.Api.DTOs;

public record MyLicenseDto(
    int EmployeeLicenseId, string SoftwareName, string? ProductKey, string? Email,
    DateOnly? StartDate, DateOnly? ExpirationDate);
