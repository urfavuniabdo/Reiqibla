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

    private static readonly HashSet<string> AllowedVideoExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".mp4", ".webm", ".ogg", ".ogv"
    };

    private static readonly HashSet<string> AllowedVideoMimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "video/mp4", "video/webm", "video/ogg", "application/octet-stream"
    };

    public static bool IsSafeUrl(string? url)
    {
        if (string.IsNullOrWhiteSpace(url)) return false;
        var trimmed = url.Trim();
        if (trimmed.StartsWith('/') && !trimmed.StartsWith("//")) return true;
        return Uri.TryCreate(trimmed, UriKind.Absolute, out var uri)
               && (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp);
    }

    public static bool IsAllowedUpload(IFormFile file, long maxImageBytes, long maxVideoBytes, out string error)
    {
        error = string.Empty;
        if (file.Length == 0)
        {
            error = "Uploaded file is empty.";
            return false;
        }

        var ext = Path.GetExtension(file.FileName);
        var isImage = !string.IsNullOrWhiteSpace(ext) && AllowedImageExtensions.Contains(ext);
        var isVideo = !string.IsNullOrWhiteSpace(ext) && AllowedVideoExtensions.Contains(ext);
        if (!isImage && !isVideo)
        {
            error = "Only PNG, JPEG, WEBP, GIF images and MP4, WEBM, OGG videos are allowed.";
            return false;
        }

        if (isVideo)
        {
            if (file.Length > maxVideoBytes)
            {
                error = $"Video exceeds the maximum allowed size ({maxVideoBytes / (1024 * 1024)} MB).";
                return false;
            }
            if (!AllowedVideoMimeTypes.Contains(file.ContentType ?? string.Empty))
            {
                error = "Invalid video content type.";
                return false;
            }
            return true;
        }

        if (file.Length > maxImageBytes)
        {
            error = $"File exceeds the maximum allowed size ({maxImageBytes / (1024 * 1024)} MB).";
            return false;
        }
        if (!AllowedImageMimeTypes.Contains(file.ContentType ?? string.Empty))
        {
            error = "Invalid image content type.";
            return false;
        }

        return true;
    }
}
