using System;
using System.Collections.Generic;

namespace KeyController.Api.Models;

public partial class Employee
{
    public int EmployeeId { get; set; }

    public string Name { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string Role { get; set; } = null!;

    public string Department { get; set; } = null!;

    public string PasswordHash { get; set; } = null!;

    public bool IsActive { get; set; }

    public virtual ICollection<ActivityRegistry> ActivityRegistries { get; set; } = new List<ActivityRegistry>();

    public virtual ICollection<EmployeeLicense> EmployeeLicenses { get; set; } = new List<EmployeeLicense>();

    public virtual ICollection<Request> RequestAdmins { get; set; } = new List<Request>();

    public virtual ICollection<Request> RequestEmployees { get; set; } = new List<Request>();
}
