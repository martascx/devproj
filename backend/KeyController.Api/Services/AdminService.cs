using KeyController.Api.Data;
using KeyController.Api.DTOs;
using System.Data;
using Microsoft.EntityFrameworkCore;

namespace KeyController.Api.Services;

public class AdminService(AppDbContext db)
{
    public Task<List<EmployeeDto>> GetEmployeesAsync() =>
        db.Employees
            .AsNoTracking()
            .OrderBy(e => e.Name)
            .Select(e => new EmployeeDto(
                e.EmployeeId, e.Name, e.Email, e.Role, e.Department, e.IsActive))
            .ToListAsync();

    // Desativar revoga as licenças ativas (o stock volta ao lote) e rejeita os pedidos em aberto
    public async Task<ServiceResult> SetEmployeeActiveAsync(int employeeId, bool active, int actorId)
    {
        if (employeeId == actorId)
            return ServiceResult.Forbidden("Não pode alterar o estado da sua própria conta.");

        await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        var employee = await db.Employees.FindAsync(employeeId);
        if (employee is null)
            return ServiceResult.NotFound("Colaborador não encontrado.");
        if (employee.IsActive == active)
            return ServiceResult.Conflict(active ? "O colaborador já está ativo." : "O colaborador já está inativo.");

        employee.IsActive = active;

        if (active)
        {
            db.Log(actorId, "Activate", "Employee", $"Reativou {employee.Name}.");
        }
        else
        {
            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            var licenses = await db.EmployeeLicenses
                .Include(l => l.License)
                .Where(l => l.EmployeeId == employeeId && l.IsActive)
                .ToListAsync();
            foreach (var l in licenses)
            {
                l.IsActive = false;
                l.Email = null;
                l.RevokeDate = today;
                l.License.Stock = Math.Min(l.License.Stock + 1, l.License.Quantity);
            }

            var open = await db.Requests
                .Where(r => r.EmployeeId == employeeId && (r.Status == "Pending" || r.Status == "Approved - Awaiting License"))
                .ToListAsync();
            foreach (var r in open)
            {
                r.Status = "Rejected";
                r.AdminId = actorId;
                r.AdminJustification = "Colaborador desativado.";
                r.ConclusionDate = DateTime.UtcNow;
            }

            db.Log(actorId, "Deactivate", "Employee",
                $"Desativou {employee.Name}: {licenses.Count} licenças revogadas e {open.Count} pedidos rejeitados.");
        }

        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        return ServiceResult.Ok(employeeId);
    }

    public Task<List<ActivityLogDto>> GetActivityAsync(string? entity = null) =>
        db.ActivityRegistries
            .AsNoTracking()
            .Where(a => string.IsNullOrWhiteSpace(entity) || a.Entity == entity)
            .OrderByDescending(a => a.RegistryDate)
            .Select(a => new ActivityLogDto(
                a.RegistryId, a.Employee.Name, a.Employee.Role, a.Action,
                a.Entity, a.RegistryDate, a.Details))
            .ToListAsync();

    public async Task<AdminMetricsDto> GetMetricsAsync()
    {
        // Lotes e licenças com a validade ultrapassada não contam como stock nem como ativos
        var today = DateOnly.FromDateTime(DateTime.UtcNow);

        var requestsByStatus = await db.Requests
            .AsNoTracking()
            .GroupBy(r => r.Status)
            .Select(g => new StatusMetricDto(g.Key, g.Count()))
            .ToListAsync();

        var resolvedMinutes = await db.Requests
            .AsNoTracking()
            .Where(r => r.ConclusionDate != null)
            .Select(r => EF.Functions.DateDiffMinute(r.CreationDateTime, r.ConclusionDate!.Value))
            .ToListAsync();

        var avgHours = resolvedMinutes.Count > 0
            ? Math.Round(resolvedMinutes.Average() / 60.0, 1)
            : 0;

        // Pedidos e tempo médio de resposta por nível de urgência (alta, média, baixa)
        var byUrgency = (await db.Requests
                .AsNoTracking()
                .Select(r => new { r.Urgency, r.Status, r.CreationDateTime, r.ConclusionDate })
                .ToListAsync())
            .GroupBy(r => r.Urgency)
            .Select(g =>
            {
                var done = g.Where(r => r.ConclusionDate != null).ToList();
                var hours = done.Count > 0
                    ? Math.Round(done.Average(r => (r.ConclusionDate!.Value - r.CreationDateTime).TotalHours), 1)
                    : 0;
                return new UrgencyMetricDto(g.Key, g.Count(), g.Count(r => r.Status == "Pending"), hours);
            })
            .OrderBy(u => u.Urgency == "High" ? 0 : u.Urgency == "Medium" ? 1 : 2)
            .ToList();

        var stockBySoftware = await db.Softwares
            .AsNoTracking()
            .OrderBy(s => s.Name)
            .Select(s => new SoftwareStockMetricDto(
                s.Name,
                s.Licenses.Where(l => l.ExpirationDate == null || l.ExpirationDate >= today).Sum(l => l.Quantity),
                s.Licenses.Where(l => l.ExpirationDate == null || l.ExpirationDate >= today).Sum(l => l.Stock),
                s.Licenses.SelectMany(l => l.EmployeeLicenses)
                    .Count(el => el.IsActive && (el.ExpirationDate == null || el.ExpirationDate >= today))))
            .ToListAsync();

        var totalActiveLicenses = await db.EmployeeLicenses
            .AsNoTracking()
            .CountAsync(el => el.IsActive && (el.ExpirationDate == null || el.ExpirationDate >= today));

        return new AdminMetricsDto(
            TotalRequests: requestsByStatus.Sum(x => x.Count),
            PendingRequests: requestsByStatus.FirstOrDefault(x => x.Status == "Pending")?.Count ?? 0,
            AwaitingLicenseRequests: requestsByStatus.FirstOrDefault(x => x.Status == "Approved - Awaiting License")?.Count ?? 0,
            AverageResolutionHours: avgHours,
            TotalActiveLicenses: totalActiveLicenses,
            RequestsByStatus: requestsByStatus,
            StockBySoftware: stockBySoftware,
            RequestsByUrgency: byUrgency);
    }
}