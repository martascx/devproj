using System.Data;
using KeyController.Api.Data;
using KeyController.Api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace KeyController.Api.Services;

public class LicenseService(AppDbContext db)
{
    public Task<List<MyLicenseDto>> GetActiveAsync(int employeeId)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        return db.EmployeeLicenses
            .Where(l => l.EmployeeId == employeeId && l.IsActive)
            .Where(l => l.ExpirationDate == null || l.ExpirationDate >= today)
            .OrderBy(l => l.License.Software.Name)
            .Select(l => new MyLicenseDto(
                l.EmployeeLicenseId, l.License.Software.Name, l.ProductKey, l.Email,
                l.StartDate, l.ExpirationDate))
            .ToListAsync();
    }

    public Task<List<AssignedLicenseDto>> GetAllAsync(int? employeeId, bool? active) =>
        db.EmployeeLicenses
            .Where(l => employeeId == null || l.EmployeeId == employeeId)
            .Where(l => active == null || l.IsActive == active)
            .OrderBy(l => l.Employee.Name)
            .ThenBy(l => l.License.Software.Name)
            .Select(l => new AssignedLicenseDto(
                l.EmployeeLicenseId, l.EmployeeId, l.Employee.Name, l.License.Software.Name,
                l.ProductKey, l.Email, l.IsActive, l.StartDate, l.ExpirationDate, l.RevokeDate))
            .ToListAsync();

    public async Task<ServiceResult> RevokeAsync(int employeeLicenseId, int adminId)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        var assigned = await db.EmployeeLicenses
            .Include(l => l.License)
            .FirstOrDefaultAsync(l => l.EmployeeLicenseId == employeeLicenseId);

        if (assigned is null)
            return ServiceResult.NotFound("Licença atribuída não encontrada.");
        if (!assigned.IsActive)
            return ServiceResult.Conflict("A licença já não está ativa.");

        // A chave e o histórico mantêm-se; só o email deixa de estar associado
        assigned.IsActive = false;
        assigned.Email = null;
        assigned.RevokeDate = DateOnly.FromDateTime(DateTime.UtcNow);
        assigned.License.Stock = Math.Min(assigned.License.Stock + 1, assigned.License.Quantity);
        db.Log(adminId, "Revoke", "EmployeeLicense", $"Revogou a licença atribuída {employeeLicenseId}.");

        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        return ServiceResult.Ok(employeeLicenseId);
    }
}
