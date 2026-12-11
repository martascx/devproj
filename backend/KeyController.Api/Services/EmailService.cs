using System.Net;
using System.Net.Mail;
using KeyController.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace KeyController.Api.Services;

public class EmailService(AppDbContext db, IConfiguration config, ILogger<EmailService> logger)
{
    public async Task NotifyAdminsHighUrgencyAsync(int requestId, string employeeName, string softwareName, string justification)
    {
        var host = config["Email:Host"];
        var username = config["Email:Username"];
        var password = config["Email:Password"];

        // Se o Mailtrap não estiver configurado no ambiente local, ignora silenciosamente
        if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password))
            return;

        var adminEmails = await db.Employees
            .AsNoTracking()
            .Where(e => e.Role == "Administrator" && e.IsActive)
            .Select(e => e.Email)
            .ToListAsync();

        if (adminEmails.Count == 0)
            return;

        try
        {
            var port = config.GetValue("Email:Port", 2525);
            var from = config["Email:From"] ?? "noreply@keycontroller.pt";

            using var client = new SmtpClient(host, port)
            {
                Credentials = new NetworkCredential(username, password),
                EnableSsl = true
            };

            using var message = new MailMessage
            {
                From = new MailAddress(from, "Key Controller"),
                Subject = $"[Urgente] Novo pedido de licença #{requestId} - {softwareName}",
                Body = $"""
                       Olá,

                       Foi registado um pedido de software com prioridade ELEVADA:

                       - Pedido: #{requestId}
                       - Colaborador: {employeeName}
                       - Software: {softwareName}
                       - Justificação: {justification}

                       Acede à plataforma Natixis para analisar e aprovar o pedido.
                       """,
                IsBodyHtml = false
            };

            foreach (var email in adminEmails)
                message.To.Add(email);

            await client.SendMailAsync(message);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Não foi possível enviar a notificação por email para o pedido #{RequestId}.", requestId);
        }
    }
}