using System;
using System.Collections.Generic;

namespace KeyController.Api.Models;

public partial class EmployeeLicense
{
    public int EmployeeLicenseId { get; set; }

    public int EmployeeId { get; set; }

    public int LicenseId { get; set; }

    public int RequestId { get; set; }

    public bool IsActive { get; set; }

    public string? ProductKey { get; set; }

    public string? Email { get; set; }

    public DateOnly? StartDate { get; set; }

    public DateOnly? ExpirationDate { get; set; }

    public DateOnly? RevokeDate { get; set; }

    public virtual Employee Employee { get; set; } = null!;

    public virtual License License { get; set; } = null!;

    public virtual Request Request { get; set; } = null!;
}
