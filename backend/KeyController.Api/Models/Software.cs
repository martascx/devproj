using System;
using System.Collections.Generic;

namespace KeyController.Api.Models;

public partial class Software
{
    public int SoftwareId { get; set; }

    public string Name { get; set; } = null!;

    public string? Version { get; set; }

    public string Category { get; set; } = null!;

    public string Company { get; set; } = null!;

    public virtual ICollection<License> Licenses { get; set; } = new List<License>();

    public virtual ICollection<Request> Requests { get; set; } = new List<Request>();
}
