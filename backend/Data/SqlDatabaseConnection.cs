using Microsoft.Data.SqlClient;

namespace iQibla.Api.Data;

public static class SqlDatabaseConnection
{
    public const string DefaultDatabase = "iQiblaEgyptCms";

    public static string ForCms(string connectionString)
    {
        var connection = new SqlConnectionStringBuilder(connectionString);
        if (string.IsNullOrWhiteSpace(connection.InitialCatalog))
            connection.InitialCatalog = DefaultDatabase;
        return connection.ConnectionString;
    }
}
