namespace KeyController.Api.DTOs;

public record EmployeeDto(
    int EmployeeId, string Name, string Email, string Role, string Department, bool IsActive);

public record ActivityLogDto(
    int RegistryId, string EmployeeName, string EmployeeRole, string Action,
    string Entity, DateTime RegistryDate, string Details);

public record StatusMetricDto(string Status, int Count);

public record UrgencyMetricDto(string Urgency, int Total, int Pending, double AverageResolutionHours);

public record SoftwareStockMetricDto(string SoftwareName, int TotalQuantity, int AvailableStock, int ActiveUsers);

public record AdminMetricsDto(
    int TotalRequests,
    int PendingRequests,
    int AwaitingLicenseRequests,
    double AverageResolutionHours,
    int TotalActiveLicenses,
    List<StatusMetricDto> RequestsByStatus,
    List<SoftwareStockMetricDto> StockBySoftware,
    List<UrgencyMetricDto> RequestsByUrgency);