--DROP DATABASE License;

GO

CREATE DATABASE License;

GO

USE License;

CREATE TABLE Employee(
	EmployeeID int IDENTITY not null PRIMARY KEY,
	Name varchar(50) not null,
	Email nvarchar(100) not null UNIQUE,
	Role nvarchar(20) not null,
	Department varchar(30) not null,
	PasswordHash varchar(255) not null,
	IsActive BIT not null DEFAULT 1,

	CHECK (Role IN ('Employee', 'Administrator', 'Superadministrator'))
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
	FOREIGN KEY (AdminID) REFERENCES Employee(EmployeeID), --pode ser atribuído um admin depois de o pedido ter sido criado, e isso implica que não possa ser FK
	CreationDateTime datetime not null DEFAULT SYSUTCDATETIME(),
	Urgency nvarchar(10) not null,
	Status nvarchar(30) not null,
	ConclusionDate datetime, --depois seria atualizada
	UserJustification nvarchar(255) not null,
	AdminJustification nvarchar(255), --depois seria atualizada

	FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID),
	FOREIGN KEY (SoftwareID) REFERENCES Software(SoftwareID),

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
	ExpirationDate date null, --pode ser uma licença vitalícia 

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
	ProductKey CHAR(64) null, --gerado pelo back-end. pode ser nulo se a licença for associada a um email
	Email nvarchar(100) null, --email associado à licença, para as licenças que requerem email
	StartDate date,
	ExpirationDate date null, --pode ser nulo se a licença for revogada
	RevokeDate date null, --pode ser nulo se a licença expirar

	FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID),
	FOREIGN KEY (LicenseID) REFERENCES License(LicenseID),
	FOREIGN KEY (RequestID) REFERENCES Request(RequestID)
);

CREATE TABLE ActivityRegistry(
	RegistryID int IDENTITY not null PRIMARY KEY,
	EmployeeID int not null,
	Action nvarchar(50) not null,
	Entity nvarchar(50) not null,
	RegistryDate datetime not null,
	Details nvarchar(255) not null,

	FOREIGN KEY (EmployeeID) REFERENCES Employee(EmployeeID),
	CHECK (Entity IN ('Request', 'License', 'EmployeeLicense', 'Employee', 'Software'))
);

--População das tabelas
INSERT INTO Employee
(Name, Email, Role, Department, PasswordHash, IsActive)
VALUES
-- Colaboradores
('Ana Ferreira', 'ana.ferreira@empresa.pt', 'Employee',
 'Marketing', '$2a$11$IxV.7IFoR6MJLY4kXtV/4.xEolUhJXer0WwuT30gU72elGif2l8v2', 1),

('Bruno Martins', 'bruno.martins@empresa.pt', 'Employee',
 'Finance', '$2a$11$U1CRN9NGkOms2dumohDjBO87Fn8cxF3s3G2tHHnvEgppFF7w1UGj.', 1),

('Carla Oliveira', 'carla.oliveira@empresa.pt', 'Employee',
 'Human Resources', '$2a$11$16KE00iL2wNvCOtbQ47GP.I6KhINA9vsblyTc5UDf.ELiySCAu/me', 1),

('Diogo Pereira', 'diogo.pereira@empresa.pt', 'Employee',
 'Engineering', '$2a$11$Bdfh.1dyUX.bi04eZGcns.dQcDJOkfKei5BgODcKEwNJmQLsBYz/W', 1),

('Eva Rodrigues', 'eva.rodrigues@empresa.pt', 'Employee',
 'Sales', '$2a$11$I5UDQE.Zbu17wQinishEW.tBKiUjQBqzAyb0i3r.FSq0PdIt2iG8m', 1),

('Rui Almeida', 'rui.almeida@empresa.pt', 'Employee',
 'Marketing', '$2a$11$7N4eTqRplav1RXa8M2mmfuNR5vKlvjOi8cgfOlsxI4iYvS0K5Dnwy', 0),

-- Administradores
('Joao Silva', 'joao.silva@empresa.pt', 'Administrator',
 'Management', '$2a$11$2mtPqotOjjSkOkuRyPukVuYFHJDijaolcqVy10QrD.tR9yDJ6/1wa', 1),

('Pedro Costa', 'pedro.costa@empresa.pt', 'Administrator',
 'Management', '$2a$11$CO23sS1UqSVC74QE2nk/C.U98N7rP1d43GIptSxC33G6rhCcbnSAS', 1),

-- Superadministrador
('Maria Santos', 'maria.santos@empresa.pt', 'Superadministrator',
 'Management', '$2a$11$oxZscE3fE8ZvKqQRdOAJw.442h/KGFaArthKdBz0fJ4Gr0pKbJtAO', 1);

 INSERT INTO Software
(Name, Version, Category, Company)
VALUES
('Microsoft 365', '2025', 'Productivity', 'Microsoft'),
('Adobe Creative Cloud', '2025', 'Design', 'Adobe'),
('JetBrains IntelliJ', '2025', 'Development', 'JetBrains'),
('AutoCAD', '2025', 'Engineering', 'Autodesk'),
('Slack', '4.0', 'Communication', 'Salesforce'),
('Visual Studio', '2022', 'Development', 'Microsoft');

INSERT INTO License
(SoftwareID, Quantity, Stock, StartDate, ExpirationDate)
VALUES
(1, 10, 8, '2025-12-01', '2027-12-31'),
(2, 10, 8, '2026-01-01', '2027-12-31'),
(3, 10, 8, '2026-01-01', '2027-06-30'),
(4, 10, 8, '2025-12-01', '2026-10-31'),
(5, 10, 8, '2026-01-01', NULL),
(6, 10, 8, '2026-01-01', '2027-12-31');

INSERT INTO Request
(EmployeeID, SoftwareID, AdminID, CreationDateTime,
 Urgency, Status, ConclusionDate,
 UserJustification, AdminJustification)
VALUES

-- DEZEMBRO 2025
(1, 1, 7, '2025-12-03 09:00:00', 'High',
 'Completed', '2025-12-04 11:00:00',
 'Necessito de ferramentas de produtividade para as minhas tarefas.',
 'Pedido aprovado e licença atribuída.'),

(2, 4, 8, '2025-12-15 10:00:00', 'Low',
 'Rejected', '2025-12-18 15:00:00',
 'Necessito de software para um projeto.',
 'Pedido rejeitado por falta de justificação.'),

-- JANEIRO 2026
(3, 2, 7, '2026-01-05 11:00:00', 'Medium',
 'Completed', '2026-01-08 10:00:00',
 'Necessito de ferramentas de design.',
 'Pedido aprovado e licença atribuída.'),

(4, 5, NULL, '2026-01-20 14:00:00', 'High',
 'Pending', NULL,
 'Necessito de ferramentas de comunicação.',
 NULL),

-- FEVEREIRO 2026
(5, 3, 8, '2026-02-02 09:30:00', 'High',
 'Completed', '2026-02-03 12:00:00',
 'Necessito de software de desenvolvimento.',
 'Pedido aprovado e licença atribuída.'),

(1, 4, 7, '2026-02-19 15:00:00', 'Medium',
 'Rejected', '2026-02-23 11:00:00',
 'Necessito de software para engenharia.',
 'Pedido rejeitado por falta de necessidade comprovada.'),

-- MARÇO 2026
(2, 1, 7, '2026-03-04 10:00:00', 'Low',
 'Completed', '2026-03-10 09:00:00',
 'Necessito de ferramentas de produtividade.',
 'Pedido aprovado e licença atribuída.'),

(3, 6, 8, '2026-03-21 11:00:00', 'Medium',
 'Approved - Awaiting License', NULL,
 'Necessito de ferramentas de desenvolvimento.',
 'Pedido aprovado. Aguarda atribuição de licença.'),

-- ABRIL 2026
(4, 2, 8, '2026-04-06 09:00:00', 'High',
 'Completed', '2026-04-07 14:00:00',
 'Necessito de software para edição gráfica.',
 'Pedido aprovado e licença atribuída.'),

(5, 5, 7, '2026-04-17 16:00:00', 'Low',
 'Rejected', '2026-04-20 10:00:00',
 'Necessito de uma ferramenta de comunicação.',
 'Pedido rejeitado por já existir uma alternativa disponível.'),

-- MAIO 2026
(1, 3, 7, '2026-05-04 08:30:00', 'Medium',
 'Completed', '2026-05-09 16:00:00',
 'Necessito de software de programação.',
 'Pedido aprovado e licença atribuída.'),

(2, 4, NULL, '2026-05-22 12:00:00', 'High',
 'Pending', NULL,
 'Necessito de software de desenho técnico.',
 NULL),

-- JUNHO 2026
(2, 4, 8, '2026-06-02 09:00:00', 'High',
 'Completed', '2026-06-02 15:00:00',
 'Necessito de ferramentas de produtividade.',
 'Pedido aprovado e licença atribuída.'),

(4, 5, 7, '2026-06-18 10:30:00', 'Medium',
 'Rejected', '2026-06-25 12:00:00',
 'Necessito de ferramentas de comunicação.',
 'Pedido rejeitado por ausência de justificação suficiente.'),

-- JULHO 2026
(5, 5, 7, '2026-07-06 11:00:00', 'Low',
 'Completed', '2026-07-15 09:00:00',
 'Necessito de software de design.',
 'Pedido aprovado e licença atribuída.'),

(1, 6, 8, '2026-07-23 14:00:00', 'High',
 'Approved - Awaiting License', NULL,
 'Necessito de ferramentas de desenvolvimento.',
 'Pedido aprovado. Aguarda disponibilidade de licença.'),

-- AGOSTO 2026
(2, 6, 8, '2026-08-03 09:00:00', 'Medium',
 'Completed', '2026-08-05 13:00:00',
 'Necessito de software de programação.',
 'Pedido aprovado e licença atribuída.'),

(3, 4, 7, '2026-08-19 15:00:00', 'Low',
 'Rejected', '2026-08-22 11:00:00',
 'Necessito de software de engenharia.',
 'Pedido rejeitado por falta de disponibilidade orçamental.'),

-- SETEMBRO 2026
(5, 4, 7, '2026-09-01 10:00:00', 'High',
 'Completed', '2026-09-04 14:00:00',
 'Necessito de ferramentas de produtividade.',
 'Pedido aprovado e licença atribuída.'),

(5, 5, NULL, '2026-09-16 11:30:00', 'Medium',
 'Pending', NULL,
 'Necessito de ferramentas de comunicação.',
 NULL),

-- OUTUBRO 2026
(2, 5, 8, '2026-10-05 09:00:00', 'High',
 'Completed', '2026-10-06 16:00:00',
 'Necessito de ferramentas de design.',
 'Pedido aprovado e licença atribuída.'),

(2, 4, 7, '2026-10-20 14:30:00', 'Low',
 'Rejected', '2026-10-24 10:00:00',
 'Necessito de software de engenharia.',
 'Pedido rejeitado por falta de justificação.'),

-- NOVEMBRO 2026
(3, 6, 7, '2026-11-02 08:45:00', 'Medium',
 'Completed', '2026-11-04 12:00:00',
 'Necessito de software de desenvolvimento.',
 'Pedido aprovado e licença atribuída.'),

(4, 6, 8, '2026-11-18 16:00:00', 'High',
 'Approved - Awaiting License', NULL,
 'Necessito de ferramentas de desenvolvimento.',
 'Pedido aprovado. Aguarda atribuição de licença.');

 INSERT INTO EmployeeLicense
(EmployeeID, LicenseID, RequestID, IsActive,
 ProductKey, Email, StartDate, ExpirationDate, RevokeDate)
VALUES

-- Microsoft 365: LicenseID 1
(1, 1, 1, 1, NULL, 'ana.ferreira@empresa.pt',
 '2025-12-04', '2027-12-31', NULL),

(2, 1, 7, 1, NULL, 'bruno.martins@empresa.pt',
 '2026-03-10', '2027-12-31', NULL),

-- Adobe Creative Cloud: LicenseID 2
(3, 2, 3, 1, NULL, 'carla.oliveira@empresa.pt',
 '2026-01-08', '2027-12-31', NULL),

(4, 2, 9, 1, NULL, 'diogo.pereira@empresa.pt',
 '2026-04-07', '2027-12-31', NULL),

-- JetBrains IntelliJ: LicenseID 3
(5, 3, 5, 1, REPLICATE('A', 64), NULL,
 '2026-02-03', '2027-06-30', NULL),

(1, 3, 11, 1, REPLICATE('B', 64), NULL,
 '2026-05-09', '2027-06-30', NULL),

-- AutoCAD: LicenseID 4
(2, 4, 13, 1, REPLICATE('C', 64), NULL,
 '2026-06-02', '2026-10-31', NULL),

(5, 4, 19, 1, REPLICATE('D', 64), NULL,
 '2026-09-04', '2026-10-31', NULL),

-- Slack: LicenseID 5
(5, 5, 15, 1, NULL, 'eva.rodrigues@empresa.pt',
 '2026-07-15', NULL, NULL),

(2, 5, 21, 1, NULL, 'bruno.martins@empresa.pt',
 '2026-10-06', NULL, NULL),

-- Visual Studio: LicenseID 6
(2, 6, 17, 1, REPLICATE('E', 64), NULL,
 '2026-08-05', '2027-12-31', NULL),

(3, 6, 23, 1, REPLICATE('F', 64), NULL,
 '2026-11-04', '2027-12-31', NULL);


 INSERT INTO ActivityRegistry
(EmployeeID, Action, Entity, RegistryDate, Details)
VALUES

-- Atividades sobre pedidos
(1, 'Create', 'Request', '2025-12-03 09:00:00',
 'Criou um pedido de Microsoft 365.'),

(7, 'Approve', 'Request', '2025-12-04 11:00:00',
 'Aprovou o pedido 1 de Microsoft 365.'),

(8, 'Reject', 'Request', '2025-12-18 15:00:00',
 'Rejeitou o pedido 2 por falta de justificação.'),

(3, 'Create', 'Request', '2026-01-05 11:00:00',
 'Criou um pedido de Adobe Creative Cloud.'),

(7, 'Approve', 'Request', '2026-01-08 10:00:00',
 'Aprovou o pedido 3.'),

(4, 'Create', 'Request', '2026-01-20 14:00:00',
 'Criou um pedido de Slack.'),

(7, 'Approve', 'Request', '2026-03-21 12:00:00',
 'Aprovou o pedido 8. Aguarda licença.'),

(7, 'Reject', 'Request', '2026-04-20 10:00:00',
 'Rejeitou o pedido 10.'),

(8, 'Approve', 'Request', '2026-07-24 09:00:00',
 'Aprovou o pedido 16. Aguarda licença.'),

(7, 'Reject', 'Request', '2026-08-22 11:00:00',
 'Rejeitou o pedido 18.'),

(9, 'View', 'Request', '2026-09-17 10:00:00',
 'Consultou os pedidos pendentes para supervisão.'),

(8, 'Approve', 'Request', '2026-11-19 10:00:00',
 'Aprovou o pedido 24. Aguarda atribuição.'),

-- Atividades sobre licenças
(7, 'Assign', 'EmployeeLicense', '2025-12-04 11:15:00',
 'Atribuiu uma licença Microsoft 365 ao colaborador 1.'),

(7, 'Assign', 'EmployeeLicense', '2026-01-08 10:15:00',
 'Atribuiu uma licença Adobe ao colaborador 3.'),

(8, 'Assign', 'EmployeeLicense', '2026-02-03 12:15:00',
 'Atribuiu uma licença IntelliJ ao colaborador 5.'),

(7, 'View', 'License', '2026-06-10 14:00:00',
 'Consultou a disponibilidade de licenças.'),

(9, 'View', 'License', '2026-10-01 09:30:00',
 'Consultou a validade das licenças para supervisão.'),

-- Atividades sobre utilizadores e software
(9, 'View', 'Employee', '2026-10-02 10:00:00',
 'Consultou os utilizadores da plataforma.'),

(7, 'View', 'Software', '2026-10-05 11:00:00',
 'Consultou o catálogo de software.'),

(8, 'View', 'License', '2026-11-20 15:00:00',
 'Consultou o stock disponível de licenças.');


 SELECT
    YEAR(CreationDateTime) AS [Year],
    MONTH(CreationDateTime) AS [Month],
    Status,
    COUNT(*) AS TotalRequests
FROM Request
GROUP BY
    YEAR(CreationDateTime),
    MONTH(CreationDateTime),
    Status
ORDER BY [Year], [Month], Status;

SELECT
    R.RequestID,
    E.Name AS Employee,
    S.Name AS Software,
    R.Status,
    R.CreationDateTime,
    R.ConclusionDate,
    DATEDIFF(
        MINUTE,
        R.CreationDateTime,
        R.ConclusionDate
    ) / 60.0 AS ResolutionHours
FROM Request R
INNER JOIN Employee E ON R.EmployeeID = E.EmployeeID
INNER JOIN Software S ON R.SoftwareID = S.SoftwareID
WHERE R.ConclusionDate IS NOT NULL
ORDER BY R.CreationDateTime;

SELECT
    S.Name AS Software,
    COUNT(EL.EmployeeLicenseID) AS TotalAssignments,
    SUM(CASE WHEN EL.IsActive = 1 THEN 1 ELSE 0 END) AS ActiveAssignments
FROM Software S
LEFT JOIN License L ON S.SoftwareID = L.SoftwareID
LEFT JOIN EmployeeLicense EL ON L.LicenseID = EL.LicenseID
GROUP BY S.Name
ORDER BY S.Name;

SELECT
    E.Name,
    E.Role,
    AR.Action,
    AR.Entity,
    AR.RegistryDate,
    AR.Details
FROM ActivityRegistry AR
INNER JOIN Employee E ON AR.EmployeeID = E.EmployeeID
ORDER BY AR.RegistryDate DESC;