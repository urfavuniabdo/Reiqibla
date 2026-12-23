namespace iQibla.Api.Data;

public static class ContentMediaPaths
{
    public static string Root(IConfiguration config, IHostEnvironment environment)
    {
        var configured = config["Media:Root"] ?? "uploads";
        return Path.GetFullPath(Path.IsPathRooted(configured)
            ? configured : Path.Combine(environment.ContentRootPath, configured));
    }
}
