using System.ComponentModel.DataAnnotations;
using System.Text.Json;

namespace iQibla.Api.Models;

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required, MinLength(6)] string Password
);

public record AuthSessionResponse(
    string Token,
    string Email,
    string DisplayName,
    string Role,
    DateTimeOffset ExpiresAtIso
);

public record CmsStateDto(
    int Version,
    DateTimeOffset UpdatedAtIso,
    JsonElement Theme,
    JsonElement SiteTexts,
    List<JsonElement> Categories,
    List<JsonElement> Products,
    List<JsonElement> Sections,
    List<MediaAssetDto> Media
);

public record MediaAssetDto(
    string Id,
    string Title,
    string Url,
    string Category,
    DateTimeOffset CreatedAtIso
);

public record ReorderRequest(
    [Required] List<string> OrderedIds
);

public record CreateOrderRequest(
    [Required, MinLength(3), MaxLength(160)] string FullName,
    [Required, MaxLength(30)] string Phone,
    [Required, MaxLength(60)] string GovernorateId,
    [Required, MinLength(10), MaxLength(500)] string Address,
    [MaxLength(500)] string? Notes,
    [Required] JsonElement Payload
);

public record UpdateOrderStatusRequest(
    [Required, MaxLength(40)] string Status
);
