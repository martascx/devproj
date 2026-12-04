using System.ComponentModel.DataAnnotations;

namespace KeyController.Api.DTOs;

public record CreateRequestDto(
    [Required] int? SoftwareId,
    [Required, AllowedValues("Low", "Medium", "High")] string Urgency,
    [Required, StringLength(255)] string Justification);

public record ApproveRequestDto([StringLength(255)] string? Justification);

public record RejectRequestDto([Required, StringLength(255)] string Justification);

public record RequestDto(
    int RequestId, int EmployeeId, string EmployeeName, int SoftwareId, string SoftwareName,
    string Urgency, string Status, DateTime CreationDateTime, DateTime? ConclusionDate,
    string UserJustification, string? AdminJustification, int? AdminId);
