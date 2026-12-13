using System.Data;
using System.Security.Cryptography;
using KeyController.Api.Data;
using KeyController.Api.DTOs;
using KeyController.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KeyController.Api.Services;

public class RequestService(AppDbContext db, IConfiguration config, EmailService emailService)
{
    private const string Pending = "Pending";
    private const string AwaitingLicense = "Approved - Awaiting License";
    private const string Rejected = "Rejected";
    private const string Completed = "Completed";

    public Task<List<RequestDto>> GetAsync(int? employeeId = null, string? status = null) =>
        db.Requests
            .Where(r => employeeId == null || r.EmployeeId == employeeId)
            .Where(r => status == null || r.Status == status)
            .OrderByDescending(r => r.CreationDateTime)
            .Select(r => new RequestDto(
                r.RequestId, r.EmployeeId, r.Employee.Name, r.SoftwareId, r.Software.Name,
                r.Urgency, r.Status, r.CreationDateTime, r.ConclusionDate,
                r.UserJustification, r.AdminJustification, r.AdminId))
            .ToListAsync();

    public async Task<ServiceResult> CreateAsync(int employeeId, CreateRequestDto dto)
    {
        var software = await db.Softwares.FindAsync(dto.SoftwareId!.Value);
        if (software is null)
            return ServiceResult.NotFound("Software não encontrado.");

        // A justificação é opcional, exceto na urgência alta (a equipa avalia se é mesmo urgente)
        var justification = string.IsNullOrWhiteSpace(dto.Justification) ? null : dto.Justification.Trim();
        if (dto.Urgency == "High" && justification is null)
            return ServiceResult.BadRequest("Os pedidos de urgência alta exigem uma justificação.");

        await using var transaction = await db.Database.BeginTransactionAsync();

        var request = new Request
        {
            EmployeeId = employeeId,
            SoftwareId = software.SoftwareId,
            Urgency = dto.Urgency,
            Status = Pending,
            UserJustification = justification
        };
        db.Requests.Add(request);
        await db.SaveChangesAsync();

        db.Log(employeeId, "Create", "Request", $"Criou o pedido {request.RequestId} de {software.Name}.");
        await db.SaveChangesAsync();
        await transaction.CommitAsync();

        if (dto.Urgency == "High")
        {
            var employeeName = await db.Employees
                .Where(e => e.EmployeeId == employeeId)
                .Select(e => e.Name)
                .FirstOrDefaultAsync() ?? $"Colaborador #{employeeId}";

            await emailService.NotifyAdminsHighUrgencyAsync(
                request.RequestId, employeeName, software.Name, dto.Justification);
        }

        return ServiceResult.Ok(request.RequestId);
    }

    public async Task<ServiceResult> ApproveAsync(int requestId, int adminId, string? justification)
    {
        // Serializable: duas aprovações em simultâneo não gastam o mesmo stock nem passam o limite
        await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        var request = await db.Requests
            .Include(r => r.Employee)
            .Include(r => r.Software)
            .FirstOrDefaultAsync(r => r.RequestId == requestId);

        if (request is null)
            return ServiceResult.NotFound("Pedido não encontrado.");
        if (request.EmployeeId == adminId)
            return ServiceResult.Forbidden("Não pode aprovar os seus próprios pedidos.");
        if (request.Status is not (Pending or AwaitingLicense))
            return ServiceResult.Conflict("O pedido já está concluído.");

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var limit = config.GetValue("Licenses:MaxActivePerEmployee", 5);
        var active = await db.EmployeeLicenses.CountAsync(l =>
            l.EmployeeId == request.EmployeeId && l.IsActive &&
            (l.ExpirationDate == null || l.ExpirationDate >= today));
        if (active >= limit)
            return ServiceResult.Conflict($"O utilizador já atingiu o limite de {limit} licenças ativas.");

        var license = await db.Licenses
            .Where(l => l.SoftwareId == request.SoftwareId && l.Stock > 0)
            .Where(l => l.StartDate == null || l.StartDate <= today)
            .Where(l => l.ExpirationDate == null || l.ExpirationDate >= today)
            .OrderBy(l => l.ExpirationDate == null)
            .ThenBy(l => l.ExpirationDate)
            .FirstOrDefaultAsync();

        request.AdminId = adminId;
        request.AdminJustification = justification ?? request.AdminJustification;
        db.Log(adminId, "Approve", "Request", $"Aprovou o pedido {requestId} de {request.Software.Name}.");

        if (license is null)
        {
            request.Status = AwaitingLicense;
        }
        else
        {
            license.Stock--;
            request.Status = Completed;
            request.ConclusionDate = DateTime.UtcNow;
            db.EmployeeLicenses.Add(new EmployeeLicense
            {
                EmployeeId = request.EmployeeId,
                LicenseId = license.LicenseId,
                RequestId = requestId,
                IsActive = true,
                ProductKey = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)),
                Email = request.Employee.Email,
                StartDate = today,
                ExpirationDate = license.ExpirationDate
            });
            db.Log(adminId, "Assign", "EmployeeLicense",
                $"Atribuiu uma licença de {request.Software.Name} ao pedido {requestId}.");
        }

        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        return ServiceResult.Ok(requestId);
    }

    public async Task<ServiceResult> RejectAsync(int requestId, int adminId, string justification)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        var request = await db.Requests.FindAsync(requestId);
        if (request is null)
            return ServiceResult.NotFound("Pedido não encontrado.");
        if (request.EmployeeId == adminId)
            return ServiceResult.Forbidden("Não pode rejeitar os seus próprios pedidos.");
        if (request.Status is not (Pending or AwaitingLicense))
            return ServiceResult.Conflict("O pedido já está concluído.");

        request.Status = Rejected;
        request.AdminId = adminId;
        request.AdminJustification = justification;
        request.ConclusionDate = DateTime.UtcNow;
        db.Log(adminId, "Reject", "Request", $"Rejeitou o pedido {requestId}.");

        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        return ServiceResult.Ok(requestId);
    }
}
