using KeyController.Api.Data;
using KeyController.Api.Models;

namespace KeyController.Api.Services;

public static class ActivityLog
{
    // Apenas acrescenta o registo; é gravado no SaveChanges da operação
    public static void Log(this AppDbContext db, int employeeId, string action, string entity, string details) =>
        db.ActivityRegistries.Add(new ActivityRegistry
        {
            EmployeeId = employeeId,
            Action = action,
            Entity = entity,
            RegistryDate = DateTime.UtcNow,
            Details = details
        });
}
