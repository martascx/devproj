namespace KeyController.Api.DTOs;

public record AssignedLicenseDto(
    int EmployeeLicenseId, int EmployeeId, string EmployeeName, string SoftwareName,
    string? ProductKey, string? Email, bool IsActive,
    DateOnly? StartDate, DateOnly? ExpirationDate, DateOnly? RevokeDate);

public record EmployeeDto(
    int EmployeeId, string Name, string Email, string Role, string Department, bool IsActive);

public record ActivityDto(
    int RegistryId, int EmployeeId, string EmployeeName, string Action, string Entity,
    DateTime RegistryDate, string Details);
