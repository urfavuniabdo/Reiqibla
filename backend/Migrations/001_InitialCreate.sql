-- iQibla Egypt CMS — SQL Server Initial Schema
-- Target: Microsoft SQL Server 2019 / 2022 / Azure SQL

IF OBJECT_ID('dbo.AdminUsers', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.AdminUsers (
        Id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
        Email NVARCHAR(256) NOT NULL,
        DisplayName NVARCHAR(128) NOT NULL,
        PasswordHash NVARCHAR(256) NOT NULL,
        Role NVARCHAR(32) NOT NULL DEFAULT 'Admin',
        CreatedAtUtc DATETIMEOFFSET NOT NULL DEFAULT SYSUTCDATETIME(),
        LastLoginAtUtc DATETIMEOFFSET NULL
    );
    CREATE UNIQUE INDEX IX_AdminUsers_Email ON dbo.AdminUsers (Email);
END;
GO

IF OBJECT_ID('dbo.CmsSiteSettings', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.CmsSiteSettings (
        Id INT NOT NULL PRIMARY KEY,
        Version INT NOT NULL DEFAULT 1,
        ThemeJson NVARCHAR(MAX) NOT NULL,
        SiteTextsJson NVARCHAR(MAX) NOT NULL,
        UpdatedAtUtc DATETIMEOFFSET NOT NULL DEFAULT SYSUTCDATETIME()
    );
END;
GO

IF OBJECT_ID('dbo.CmsCategories', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.CmsCategories (
        Id NVARCHAR(100) NOT NULL PRIMARY KEY,
        Slug NVARCHAR(100) NOT NULL,
        SortOrder INT NOT NULL DEFAULT 0,
        Visible BIT NOT NULL DEFAULT 1,
        PayloadJson NVARCHAR(MAX) NOT NULL,
        UpdatedAtUtc DATETIMEOFFSET NOT NULL DEFAULT SYSUTCDATETIME()
    );
    CREATE UNIQUE INDEX IX_CmsCategories_Slug ON dbo.CmsCategories (Slug);
END;
GO

IF OBJECT_ID('dbo.CmsProducts', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.CmsProducts (
        Id NVARCHAR(120) NOT NULL PRIMARY KEY,
        Slug NVARCHAR(120) NOT NULL,
        Category NVARCHAR(40) NOT NULL,
        Featured BIT NOT NULL DEFAULT 0,
        Visible BIT NOT NULL DEFAULT 1,
        SortOrder INT NOT NULL DEFAULT 0,
        PayloadJson NVARCHAR(MAX) NOT NULL,
        UpdatedAtUtc DATETIMEOFFSET NOT NULL DEFAULT SYSUTCDATETIME()
    );
    CREATE UNIQUE INDEX IX_CmsProducts_Slug ON dbo.CmsProducts (Slug);
END;
GO

IF OBJECT_ID('dbo.CmsSections', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.CmsSections (
        Id NVARCHAR(120) NOT NULL PRIMARY KEY,
        PageKey NVARCHAR(60) NOT NULL,
        Layout NVARCHAR(60) NOT NULL,
        SortOrder INT NOT NULL DEFAULT 0,
        Visible BIT NOT NULL DEFAULT 1,
        PayloadJson NVARCHAR(MAX) NOT NULL,
        UpdatedAtUtc DATETIMEOFFSET NOT NULL DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_CmsSections_PageKey_SortOrder ON dbo.CmsSections (PageKey, SortOrder);
END;
GO

IF OBJECT_ID('dbo.CmsMediaAssets', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.CmsMediaAssets (
        Id NVARCHAR(120) NOT NULL PRIMARY KEY,
        Title NVARCHAR(200) NOT NULL,
        Url NVARCHAR(500) NOT NULL,
        Category NVARCHAR(40) NOT NULL,
        ContentType NVARCHAR(100) NULL,
        FileSizeBytes BIGINT NOT NULL DEFAULT 0,
        CreatedAtUtc DATETIMEOFFSET NOT NULL DEFAULT SYSUTCDATETIME()
    );
END;
GO

IF OBJECT_ID('dbo.Orders', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Orders (
        OrderNumber NVARCHAR(40) NOT NULL PRIMARY KEY,
        CustomerName NVARCHAR(160) NOT NULL,
        Phone NVARCHAR(30) NOT NULL,
        GovernorateId NVARCHAR(60) NOT NULL,
        Address NVARCHAR(500) NOT NULL,
        Notes NVARCHAR(500) NULL,
        Status NVARCHAR(40) NOT NULL DEFAULT 'confirmed',
        SubtotalEgp DECIMAL(18,2) NOT NULL DEFAULT 0,
        ShippingEgp DECIMAL(18,2) NOT NULL DEFAULT 0,
        TotalEgp DECIMAL(18,2) NOT NULL DEFAULT 0,
        PayloadJson NVARCHAR(MAX) NOT NULL,
        CreatedAtUtc DATETIMEOFFSET NOT NULL DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_Orders_CreatedAtUtc ON dbo.Orders (CreatedAtUtc DESC);
END;
GO
