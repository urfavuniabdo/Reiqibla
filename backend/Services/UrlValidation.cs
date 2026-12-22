namespace iQibla.Api.Services;

public static class UrlValidation
{
    private static readonly HashSet<string> AllowedImageExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".png", ".jpg", ".jpeg", ".webp", ".gif"
    };

    private static readonly HashSet<string> AllowedImageMimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "image/png", "image/jpeg", "image/webp", "image/gif"
    };

    public static bool IsSafeUrl(string? url)
    {
        if (string.IsNullOrWhiteSpace(url)) return false;
        var trimmed = url.Trim();
        if (trimmed.StartsWith('/') && !trimmed.StartsWith("//")) return true;
        return Uri.TryCreate(trimmed, UriKind.Absolute, out var uri)
               && (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp);
    }

    public static bool IsAllowedUpload(IFormFile file, long maxBytes, out string error)
    {
        error = string.Empty;
        if (file.Length == 0)
        {
            error = "Uploaded file is empty.";
            return false;
        }
        if (file.Length > maxBytes)
        {
            error = $"File exceeds the maximum allowed size ({maxBytes / (1024 * 1024)} MB).";
            return false;
        }

        var ext = Path.GetExtension(file.FileName);
        if (string.IsNullOrWhiteSpace(ext) || !AllowedImageExtensions.Contains(ext))
        {
            error = "Only PNG, JPEG, WEBP, and GIF image files are allowed.";
            return false;
        }

        if (!AllowedImageMimeTypes.Contains(file.ContentType))
        {
            error = "Invalid image content type.";
            return false;
        }

        return true;
    }
}
