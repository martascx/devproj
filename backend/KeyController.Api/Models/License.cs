using System;
using System.Collections.Generic;

namespace KeyController.Api.Models;

public partial class License
{
    public int LicenseId { get; set; }

    public int SoftwareId { get; set; }

    public int Quantity { get; set; }

    public int Stock { get; set; }

    public DateOnly? StartDate { get; set; }

    public DateOnly? ExpirationDate { get; set; }

    public virtual ICollection<EmployeeLicense> EmployeeLicenses { get; set; } = new List<EmployeeLicense>();

    public virtual Software Software { get; set; } = null!;
}
