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
     },
     "Jwt": {
       "Key": "<texto aleatório com pelo menos 32 caracteres>"
     }
   }
   ```

3. Correr a API:

   ```powershell
   dotnet run --project backend/KeyController.Api
   ```

## Utilização

Fazer login em `POST http://localhost:5073/api/auth/login`:

```json
{ "email": "ana.ferreira@empresa.pt", "password": "Teste-131678!" }
```

A resposta traz um `token`, que se envia nos outros pedidos no cabeçalho `Authorization: Bearer <token>` (por exemplo em `GET /api/software`).

Todos os utilizadores de teste têm a mesma password (apenas para desenvolvimento, dados fictícios). `rui.almeida@empresa.pt` está inativo e não consegue entrar.

Quem já tinha a base `License` criada antes dos hashes BCrypt tem de a apagar e voltar a correr o `queries.sql`.

No Docker, a chave JWT passa-se na variável `Jwt__Key`.

## Equipa

- Afonso Cruz
- João Magano
- Marta Carvalho
