# devproj

Sistema interno de pedidos de instalação e ativação de software.

## Stack

- Frontend: Angular
- Backend: C# (ASP.NET Core)
- Base de dados: SQL Server

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `backend/` | API em C# |
| `frontend/` | Aplicação Angular |
| `database/schema/` | Script de criação da base de dados |
| `database/seed/` | Dados fictícios |
| `docs/cvda/` | Requisitos, casos de uso e wireframes |
| `docs/diagramas/` | Modelo ER e outros diagramas |

O registo do trabalho, das decisões e do uso de IA está em [registoDesenvolvimento.md](registoDesenvolvimento.md).

## Instalação

_A preencher._

## Configuração

Requisitos: .NET SDK 11 e SQL Server LocalDB.

1. Criar a base de dados (a partir da raiz do repositório):

   ```powershell
   sqlcmd -S "(localdb)\MSSQLLocalDB" -E -b -I -f 65001 -i queries.sql
   ```

2. Criar o ficheiro `backend/KeyController.Api/appsettings.Local.json` (não vai para o Git):

   ```json
   {
     "ConnectionStrings": {
       "License": "Server=(localdb)\\MSSQLLocalDB;Database=License;Trusted_Connection=True;TrustServerCertificate=True"
     }
   }
   ```

3. Correr a API e abrir <http://localhost:5073/api/software>:

   ```powershell
   dotnet run --project backend/KeyController.Api
   ```

## Utilização

_A preencher._

## Equipa

- Afonso Cruz
- João Magano
- Marta Carvalho
