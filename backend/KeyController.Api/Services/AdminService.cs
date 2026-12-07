using KeyController.Api.Data;
using KeyController.Api.DTOs;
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
            StockBySoftware: stockBySoftware);
    }
}