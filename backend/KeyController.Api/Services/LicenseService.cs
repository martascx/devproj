using System.Data;
using KeyController.Api.Data;
using KeyController.Api.DTOs;
using KeyController.Api.Models;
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

    public Task<List<LicenseStockDto>> GetStockAsync() =>
        db.Licenses
            .AsNoTracking()
            .OrderBy(l => l.Software.Name)
            .Select(l => new LicenseStockDto(
                l.LicenseId, l.SoftwareId, l.Software.Name, l.Quantity, l.Stock,
                l.StartDate, l.ExpirationDate))
            .ToListAsync();

    public Task<List<AssignedLicenseDto>> GetAllAssignedAsync() =>
        db.EmployeeLicenses
            .AsNoTracking()
            .OrderByDescending(l => l.StartDate)
            .Select(l => new AssignedLicenseDto(
                l.EmployeeLicenseId, l.RequestId, l.EmployeeId, l.Employee.Name,
                l.License.Software.Name, l.IsActive, l.ProductKey, l.Email,
                l.StartDate, l.ExpirationDate, l.RevokeDate))
            .ToListAsync();

    public async Task<ServiceResult> CreateBatchAsync(int superAdminId, CreateLicenseBatchDto dto)
    {
        var software = await db.Softwares.FindAsync(dto.SoftwareId!.Value);
        if (software is null)
            return ServiceResult.NotFound("Software não encontrado.");

        if (dto.ExpirationDate.HasValue && dto.ExpirationDate < dto.StartDate)
            return ServiceResult.Conflict("A data de expiração não pode ser anterior à data de início.");

        var license = new License
        {
            SoftwareId = software.SoftwareId,
            Quantity = dto.Quantity,
            Stock = dto.Quantity,
            StartDate = dto.StartDate,
            ExpirationDate = dto.ExpirationDate
        };

        db.Licenses.Add(license);
        await db.SaveChangesAsync();

        db.Log(superAdminId, "Create", "License",
            $"Disponibilizou {dto.Quantity} novas licenças de {software.Name} (Lote #{license.LicenseId}).");
        await db.SaveChangesAsync();

        return ServiceResult.Ok(license.LicenseId);
    }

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