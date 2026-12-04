CREATE DATABASE License;

GO

USE License;

CREATE TABLE Administrator(
	AdminID int IDENTITY not null PRIMARY KEY,
	Name varchar(50) not null,
	Email nvarchar(100) not null,
	Role varchar(20) not null,
	Department varchar(30) not null,
	PasswordHash varchar(255) not null
	);

CREATE TABLE Employee(
	EmployeeID int IDENTITY not null PRIMARY KEY,
	Name varchar(50) not null,
	Email nvarchar(100) not null,
	Department varchar(30) not null,
	PasswordHash varchar(255) not null,
	IsActive BIT not null DEFAULT 1
);

CREATE TABLE Software(
	SoftwareID int IDENTITY not null PRIMARY KEY,
	Name nvarchar(50) not null,
	Version nvarchar(10),
	Category nvarchar(20) not null,
	Company nvarchar(20) not null
);

CREATE TABLE Request(
	RequestID int IDENTITY not null PRIMARY KEY,
	EmployeeID int not null,
	SoftwareID int not null,
	AdminID int null, --pode ser atribuído um admin depois de o pedido ter sido criado
	CreationDateTime datetime not null DEFAULT SYSUTCDATETIME(),
	Urgency nvarchar(10) not null,
	Status nvarchar(30) not null,
	ConclusionDate datetime, --depois seria atualizada
	UserJustification nvarchar(255) not null,
	AdminJustification nvarchar(255), --depois seria atualizada

	FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID),
	FOREIGN KEY (SoftwareID) REFERENCES Software(SoftwareID),
	FOREIGN KEY (AdminID) REFERENCES Administrator(AdminID),

	CHECK (Urgency IN ('Low', 'Medium', 'High')),
	CHECK (Status IN (
		'Pending',
		'Approved - Awaiting License',
		'Rejected',
		'Completed' 
	))
);

CREATE TABLE License(
	LicenseID int IDENTITY not null PRIMARY KEY,
	SoftwareID int not null,
	Quantity int not null,
	Stock int not null,
	StartDate date,
	ExpirationDate date, --pode ser uma licença vitalícia 

	FOREIGN KEY (SoftwareID) REFERENCES Software(SoftwareID),
	CHECK (Quantity >= 0),
	CHECK (Stock >= 0 AND Stock <= Quantity)
);

CREATE TABLE EmployeeLicense(
	EmployeeLicenseID int IDENTITY not null PRIMARY KEY,
	EmployeeID int not null,
	LicenseID int not null,
	RequestID int not null,
	IsActive BIT not null DEFAULT 1,
	ProductKey nvarchar(50) null, --teremos que dar hash desta chave, para as licenças que funcionam por chave
	Email nvarchar(100) null, --email associado à licença, para as licenças que requerem email

	FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID),
	FOREIGN KEY (LicenseID) REFERENCES License(LicenseID),
	FOREIGN KEY (RequestID) REFERENCES Request(RequestID)
);

--População das tabelas
INSERT INTO Administrator (Name, Email, Role, Department, PasswordHash)
VALUES
('Joao Silva', 'joao.silva@empresa.pt', 'Admin', 'Management', 'DEMO_HASH_001'),
('Pedro Costa', 'pedro.costa@empresa.pt', 'Admin', 'Management', 'DEMO_HASH_002'),
('Maria Santos', 'maria.santos@empresa.pt', 'Superuser', 'Management', 'DEMO_HASH_003');

INSERT INTO Employee (Name, Email, Department, PasswordHash, IsActive)
VALUES
('Ana Ferreira', 'ana.ferreira@empresa.pt', 'Marketing', 'DEMO_HASH_004', 1),
('Bruno Martins', 'bruno.martins@empresa.pt', 'Finance', 'DEMO_HASH_005', 1),
('Carla Oliveira', 'carla.oliveira@empresa.pt', 'Human Resources', 'DEMO_HASH_006', 1),
('Diogo Pereira', 'diogo.pereira@empresa.pt', 'Engineering', 'DEMO_HASH_007', 1),
('Eva Rodrigues', 'eva.rodrigues@empresa.pt', 'Sales', 'DEMO_HASH_008', 1),
('Rui Almeida', 'rui.almeida@empresa.pt', 'Marketing', 'DEMO_HASH_009', 0);

INSERT INTO Software (Name, Version, Category, Company)
VALUES
('Microsoft 365', '2025', 'Productivity', 'Microsoft'),
('Adobe Creative Cloud', '2025', 'Design', 'Adobe'),
('JetBrains IntelliJ', '2025', 'Development', 'JetBrains'),
('AutoCAD', '2025', 'Engineering', 'Autodesk'),
('Slack', '4.0', 'Communication', 'Salesforce'),
('Visual Studio', '2022', 'Development', 'Microsoft');

INSERT INTO License (SoftwareID, Quantity, Stock, StartDate, ExpirationDate)
VALUES
(1, 10, 7, '2026-01-01', '2027-12-31'),
(2, 5, 4, '2026-01-01', '2026-12-20'),
(3, 8, 7, '2026-01-01', '2027-06-30'),
(4, 3, 3, '2025-01-01', '2026-10-31'),
(5, 20, 20, '2026-01-01', NULL),
(6, 6, 6, '2026-01-01', '2027-12-31');

INSERT INTO Request
(EmployeeID, SoftwareID, AdminID, CreationDateTime, Urgency,
 Status, ConclusionDate, UserJustification, AdminJustification)
VALUES
-- Pedidos concluídos
(1, 1, 1, '2026-11-01 09:00:00', 'High',
 'Completed', '2026-11-02', 'Necessito do Microsoft 365 para realizar as minhas tarefas.',
 'Pedido aprovado e licença atribuída.'),

(2, 1, 1, '2026-11-02 10:30:00', 'Medium',
 'Completed', '2026-11-03', 'Necessito do Microsoft 365 para trabalhar com documentos.',
 'Pedido aprovado e licença atribuída.'),

(3, 1, 2, '2026-11-03 11:00:00', 'Low',
 'Completed', '2026-11-04', 'Necessito do Microsoft 365 para utilização profissional.',
 'Pedido aprovado e licença atribuída.'),

(4, 2, 1, '2026-11-04 14:00:00', 'High',
 'Completed', '2026-11-05', 'Necessito do Adobe Creative Cloud para projetos de design.',
 'Pedido aprovado e licença atribuída.'),

(1, 3, 2, '2026-11-05 15:30:00', 'Medium',
 'Completed', '2026-11-06', 'Necessito do IntelliJ para desenvolvimento de software.',
 'Pedido aprovado e licença atribuída.'),

-- Pedido pendente
(5, 4, NULL, '2026-11-10 09:15:00', 'High',
 'Pending', NULL, 'Necessito do AutoCAD para realizar projetos técnicos.',
 NULL),

-- Pedido aprovado, à espera de licença
(5, 2, 1, '2026-11-11 10:00:00', 'Medium',
 'Approved - Awaiting License', NULL, 'Necessito do Adobe para trabalhar em materiais gráficos.',
 'Pedido aprovado. Aguarda disponibilidade de licença.'),

-- Pedido rejeitado
(2, 4, 2, '2026-11-12 11:30:00', 'Low',
 'Rejected', '2026-11-13', 'Necessito do AutoCAD para um projeto.',
 'Pedido rejeitado por falta de justificação suficiente.'),

-- Outro pedido pendente
(4, 5, NULL, '2026-11-15 12:00:00', 'Medium',
 'Pending', NULL, 'Necessito do Slack para comunicação com a equipa.',
 NULL),

-- Outro pedido aprovado, à espera de licença
(3, 6, 2, '2026-11-16 16:00:00', 'High',
 'Approved - Awaiting License', NULL, 'Necessito do Visual Studio para desenvolvimento.',
 'Pedido aprovado. Aguarda atribuição da licença.');


 INSERT INTO EmployeeLicense
(EmployeeID, LicenseID, RequestID, IsActive, ProductKey)
VALUES
(1, 1, 1, 1, 'DEMO-M365-0001'),
(2, 1, 2, 1, 'DEMO-M365-0002'),
(3, 1, 3, 1, 'DEMO-M365-0003'),
(4, 2, 4, 1, 'DEMO-ADOBE-0001'),
(1, 3, 5, 1, 'DEMO-INTELLIJ-0001');


-- Consulta de dados

SELECT AdminID, Name, Email, Role
FROM Administrator;

SELECT EmployeeID, Name, Email, Department, IsActive
FROM Employee;

SELECT
    R.RequestID,
    E.Name AS Employee,
    S.Name AS Software,
    A.Name AS Administrator,
    R.Urgency,
    R.Status,
    R.CreationDateTime
FROM Request R
INNER JOIN Employee E ON R.EmployeeID = E.EmployeeID
INNER JOIN Software S ON R.SoftwareID = S.SoftwareID
LEFT JOIN Administrator A ON R.AdminID = A.AdminID
ORDER BY R.RequestID;

SELECT
    S.Name AS Software,
    L.Quantity,
    L.Stock,
    L.ExpirationDate
FROM License L
INNER JOIN Software S ON L.SoftwareID = S.SoftwareID;

SELECT
    E.Name AS Employee,
    S.Name AS Software,
    EL.ProductKey,
	EL.Email,
    EL.IsActive
FROM EmployeeLicense EL
INNER JOIN Employee E ON EL.EmployeeID = E.EmployeeID
INNER JOIN License L ON EL.LicenseID = L.LicenseID
INNER JOIN Software S ON L.SoftwareID = S.SoftwareID;