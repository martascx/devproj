# ---------- Stage 1: build ----------
FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src

# Restore packages first (cached until the .csproj changes)
COPY KeyController.Api.csproj .
RUN dotnet restore

# Copy the code and publish a Release build
COPY . .
RUN dotnet publish -c Release -o /app/publish --no-restore

# ---------- Stage 2: run ----------
FROM mcr.microsoft.com/dotnet/aspnet:11.0
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_HTTP_PORTS=8080
# Development para manter o OpenAPI/Swagger acessível durante o desenvolvimento e demo
ENV ASPNETCORE_ENVIRONMENT=Development
EXPOSE 8080

ENTRYPOINT ["dotnet", "KeyController.Api.dll"]