using System;
using System.Collections.Generic;

namespace KeyController.Api.Models;

public partial class Request
{
    public int RequestId { get; set; }

    public int EmployeeId { get; set; }

    public int SoftwareId { get; set; }

    public int? AdminId { get; set; }

    public DateTime CreationDateTime { get; set; }

    public string Urgency { get; set; } = null!;

    public string Status { get; set; } = null!;

    public DateTime? ConclusionDate { get; set; }

    public string UserJustification { get; set; } = null!;

    public string? AdminJustification { get; set; }

    public virtual Employee? Admin { get; set; }

    public virtual Employee Employee { get; set; } = null!;

    public virtual ICollection<EmployeeLicense> EmployeeLicenses { get; set; } = new List<EmployeeLicense>();

    public virtual Software Software { get; set; } = null!;
}
