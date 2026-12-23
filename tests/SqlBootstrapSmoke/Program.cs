using iQibla.Api.Data;
using Microsoft.Data.SqlClient;

static string DatabaseName(string connection) => new SqlConnectionStringBuilder(connection).InitialCatalog;

if (DatabaseName(SqlDatabaseConnection.ForCms("Server=sql.example.invalid")) != SqlDatabaseConnection.DefaultDatabase)
    throw new Exception("The CMS database should be selected when no database is specified.");

if (DatabaseName(SqlDatabaseConnection.ForCms("Server=sql.example.invalid;Database=CustomCms")) != "CustomCms")
    throw new Exception("An explicitly selected database should be preserved.");

Console.WriteLine("SQL bootstrap connection checks passed.");
