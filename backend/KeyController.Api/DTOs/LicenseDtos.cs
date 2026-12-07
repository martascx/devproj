namespace KeyController.Api.DTOs;
using System.ComponentModel.DataAnnotations;

public record MyLicenseDto(
    int EmployeeLicenseId, string SoftwareName, string? ProductKey, string? Email,
    DateOnly? StartDate, DateOnly? ExpirationDate);

public record LicenseStockDto(
    int LicenseId, int SoftwareId, string SoftwareName, int Quantity, int Stock,
    DateOnly? StartDate, DateOnly? ExpirationDate);

public record AssignedLicenseDto(
    int EmployeeLicenseId, int RequestId, int EmployeeId, string EmployeeName,
    string SoftwareName, bool IsActive, string? ProductKey, string? Email,
    DateOnly? StartDate, DateOnly? ExpirationDate, DateOnly? RevokeDate);

public record CreateLicenseBatchDto(
    [Required] int? SoftwareId,
    [Required, Range(1, 10000)] int Quantity,
    [Required] DateOnly StartDate,
    DateOnly? ExpirationDate);