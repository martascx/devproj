using System;
using System.Collections.Generic;

namespace KeyController.Api.Models;

public partial class ActivityRegistry
{
    public int RegistryId { get; set; }

    public int EmployeeId { get; set; }

    public string Action { get; set; } = null!;

    public string Entity { get; set; } = null!;

    public DateTime RegistryDate { get; set; }

    public string Details { get; set; } = null!;

    public virtual Employee Employee { get; set; } = null!;
}
