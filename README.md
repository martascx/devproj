# Nactive

Plataforma interna para pedir, aprovar e gerir licenças de software.

- **Colaboradores** pedem licenças e veem as suas chaves de ativação.
- **Administradores** aprovam ou rejeitam pedidos, atribuem e revogam licenças.
- **Chefe de equipa** acompanha os indicadores da equipa, gere o software e o stock de licenças.

## Stack

- Frontend: Angular (TypeScript e CSS)
- Backend: C# (ASP.NET Core, Entity Framework Core)
- Base de dados: SQL Server
- Docker para arrancar tudo de uma vez

## Estrutura

| Pasta / ficheiro | Conteúdo |
|---|---|
| `frontend/` | Aplicação Angular |
| `backend/` | API em C# |
| `queries.sql` | Criação da base de dados e dados de teste |
| `docker-compose.yml` | Base de dados, API e frontend em Docker |
| `docs/cvda/` | Requisitos, casos de uso e wireframes |
| `docs/diagramas/` | Modelo ER e outros diagramas |

O registo do trabalho, das decisões e do uso de IA está em [registoDesenvolvimento.md](registoDesenvolvimento.md).

## Arrancar com Docker (recomendado)

Requisitos: Docker Desktop. Não é preciso .NET, Node nem SQL Server, nem configurar ficheiros (as passwords de desenvolvimento estão no `docker-compose.yml`).

```powershell
docker compose up --build
```

| Serviço | Endereço |
|---|---|
| Aplicação | <http://localhost:8080> |
| API | <http://localhost:5000> |

Na primeira vez a base de dados é criada a partir do `queries.sql`. Para a recriar (por exemplo, depois de mudar o `queries.sql`):

```powershell
docker compose down -v
```

```powershell
docker compose up --build
```

## Arrancar sem Docker (desenvolvimento)

Requisitos: .NET SDK 11, SQL Server LocalDB e Node.js.

1. Criar a base de dados (a partir da raiz do repositório):

   ```powershell
   sqlcmd -S "(localdb)\MSSQLLocalDB" -E -b -I -f 65001 -i queries.sql
   ```

   Para a recriar, apagar primeiro a base existente:

   ```powershell
   sqlcmd -S "(localdb)\MSSQLLocalDB" -E -Q "ALTER DATABASE License SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE License;"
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

3. Correr a API (fica em <http://localhost:5073>):

   ```powershell
   dotnet run --project backend/KeyController.Api
   ```

4. Noutro terminal, correr o frontend (fica em <http://localhost:4200>):

   ```powershell
   cd frontend
   npm install
   npm start
   ```

## Utilizadores de teste

Todos têm a password `Teste-131678!` (apenas para desenvolvimento, dados fictícios).

| Papel | Email |
|---|---|
| Colaborador | `ana.ferreira@empresa.pt` |
| Administrador | `joao.silva@empresa.pt` |
| Administrador | `pedro.costa@empresa.pt` |
| Administrador | `rita.moreira@empresa.pt` |
| Chefe de equipa (Superadministrator) | `maria.santos@empresa.pt` |

Há mais colaboradores no `queries.sql`, com a mesma password. `rui.almeida@empresa.pt` e `francisco.teixeira@empresa.pt` estão inativos e não conseguem entrar.

## Regras

- Ao aprovar, a API gera a chave de ativação e associa-a ao email da empresa de quem pediu. Sem stock, o pedido fica "aprovado, à espera de licença" e pode ser aprovado de novo quando houver licenças.
- Ao revogar, o email deixa de estar associado à chave e a licença volta ao stock.
- A urgência do pedido é baixa, média ou alta. A justificação é opcional, exceto na urgência alta, onde é obrigatória
  (a API responde 400 e a base de dados tem um `CHECK`). Os administradores veem primeiro os pedidos de urgência alta.
- Cada utilizador pode ter várias licenças do mesmo software, até ao máximo de licenças ativas em `Licenses:MaxActivePerEmployee` (`appsettings.json`, 5).
- Ninguém decide os próprios pedidos: os pedidos de administradores e do chefe são decididos por outro administrador.
- Licenças e lotes com a validade ultrapassada deixam de contar como ativos e como stock.

## API

Login em `POST /api/auth/login` com `{ "email": "...", "password": "..." }`. A resposta traz um `token`, que se envia nos outros pedidos no cabeçalho `Authorization: Bearer <token>`. As datas e horas são devolvidas em UTC.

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
| `PUT /api/admin/employees/{id}/deactivate` | chefe | desativa o colaborador (revoga licenças e rejeita pedidos em aberto) |
| `PUT /api/admin/employees/{id}/activate` | chefe | reativa o colaborador |
| `GET /api/admin/activity?entity=` | chefe | registo de atividades, mais recentes primeiro |

O browser só pode chamar a API a partir de `http://localhost:4200` (Angular) e `http://localhost:8080` (Docker). No Docker, a chave JWT passa-se na variável `Jwt__Key`.

## PowerBI

Por forma a complementar a aplicação desenvolvida, criou-se um dashboard em PowerBI que mimica a interface do utilizador e apresenta KPI's para os utilizadores, administradores, e pedidos. O relatório encontra-se disponível em `https://app.powerbi.com/links/zO96jI4Q_Z?ctid=4302c0e0-c13c-4843-957f-75bf0d3b8bff&pbi_source=linkShare`. O ficheiro-base do relatório encontra-se neste repositório (*devproj.pbix*).

## Equipa

- Afonso Cruz
- João Magano
- Marta Carvalho
