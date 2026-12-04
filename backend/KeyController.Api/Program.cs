using KeyController.Api.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Configuração local de cada elemento (fora do Git)
builder.Configuration.AddJsonFile("appsettings.Local.json", optional: true, reloadOnChange: true);
// As variáveis de ambiente (ex.: Docker) têm prioridade sobre o ficheiro local
builder.Configuration.AddEnvironmentVariables();

var connectionString = builder.Configuration.GetConnectionString("License")
    ?? throw new InvalidOperationException("Falta a connection string 'License' em appsettings.Local.json (ver README).");

// Add services to the container.
builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlServer(connectionString));

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
