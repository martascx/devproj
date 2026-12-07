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

### Com Docker

Requisitos: Docker Desktop. Não é preciso .NET nem LocalDB, nem configurar ficheiros.

Arrancar a base de dados e a API (as passwords de desenvolvimento estão no `docker-compose.yml`):

```powershell
docker compose up --build
```

A API fica em <http://localhost:5000> (sem Docker é a porta 5073). A base é criada com o `queries.sql` na primeira vez; para a recriar, `docker compose down -v`.

O frontend só arranca com `docker compose --profile frontend up --build`, quando existir a aplicação Angular.

## Utilização

Fazer login em `POST http://localhost:5073/api/auth/login`:

```json
{ "email": "ana.ferreira@empresa.pt", "password": "Teste-131678!" }
```

Outros utilizadores de teste (mesma password):

| Papel | Email |
|---|---|
| Colaborador | `ana.ferreira@empresa.pt` |
| Administrador | `joao.silva@empresa.pt` |
| Administrador | `pedro.costa@empresa.pt` |
| Administrador | `rita.moreira@empresa.pt` |
| Chefe de equipa (Superadministrator) | `maria.santos@empresa.pt` |

A resposta traz um `token`, que se envia nos outros pedidos no cabeçalho `Authorization: Bearer <token>` (por exemplo em `GET /api/software`).

Todos os utilizadores de teste têm a mesma password (apenas para desenvolvimento, dados fictícios). `rui.almeida@empresa.pt` e `francisco.teixeira@empresa.pt` estão inativos e não conseguem entrar. Há mais colaboradores de teste (ver `queries.sql`), todos com a mesma password.

Quem já tinha a base `License` criada antes dos hashes BCrypt tem de a apagar e voltar a correr o `queries.sql`.

No Docker, a chave JWT passa-se na variável `Jwt__Key`.

### Pedidos e licenças

| Endpoint | Quem | O que faz |
|---|---|---|
| `GET /api/software` | todos | catálogo de software |
| `POST /api/software` | administradores e chefe | adiciona software: `name`, `version`, `category`, `company` |
| `POST /api/requests` | todos | cria um pedido: `softwareId`, `urgency` (`Low`, `Medium`, `High`), `justification` |
| `GET /api/requests/my?status=` | todos | os próprios pedidos |
| `GET /api/requests?status=Pending` | administrador | todos os pedidos (filtro opcional) |
| `PUT /api/requests/{id}/approve` | administrador | aprova (corpo `{}` ou com `justification`) |
| `PUT /api/requests/{id}/reject` | administrador | rejeita (`justification` obrigatória) |
| `GET /api/licenses/my` | todos | as suas licenças ativas e chaves |
| `GET /api/licenses` | administradores e chefe | stock de licenças por lote |
| `POST /api/licenses` | chefe | cria um lote: `softwareId`, `quantity`, `startDate`, `expirationDate` |
| `GET /api/licenses/assigned` | administrador | licenças atribuídas |
| `PUT /api/licenses/assigned/{id}/revoke` | administrador | revoga uma licença atribuída |
| `GET /api/admin/metrics` | chefe | indicadores (pedidos, tempo médio, stock) |
| `GET /api/admin/employees` | chefe | utilizadores |
| `GET /api/admin/activity?entity=` | chefe | registo de atividades, mais recentes primeiro |

O browser só pode chamar a API a partir de `http://localhost:4200` (Angular) e `http://localhost:8080` (Docker).

Regras:

- Ao aprovar, a API gera a chave e associa-a ao email da empresa de quem pediu. Sem stock, o pedido fica em `Approved - Awaiting License` e pode ser aprovado de novo.
- Ao revogar, o email deixa de estar associado à chave e o stock é reposto.
- Cada utilizador pode ter várias licenças do mesmo software, até ao máximo de licenças ativas em `Licenses:MaxActivePerEmployee` (`appsettings.json`, 5).
- Um administrador não pode aprovar nem rejeitar os próprios pedidos.

## Equipa

- Afonso Cruz
- João Magano
- Marta Carvalho
