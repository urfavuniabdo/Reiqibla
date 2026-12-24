using System.Text.Json;
using iQibla.Api.Data;
using iQibla.Api.Models;
using iQibla.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public partial class AdminController(AppDbContext db, IConfiguration config, IWebHostEnvironment env) : ControllerBase
{
    [HttpPost("media/upload")]
    [HttpPost("media")]
    [RequestSizeLimit(105 * 1024 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = 105 * 1024 * 1024)]
    public async Task<ActionResult<MediaAssetDto>> UploadMedia(
        IFormFile file,
        [FromForm] string? title,
        [FromForm] string? category
    )
    {
        var maxImageBytes = config.GetValue<long>("Media:MaxFileSizeBytes", 5 * 1024 * 1024);
        var maxVideoBytes = config.GetValue<long>("Media:MaxVideoSizeBytes", 100L * 1024 * 1024);
        if (!UrlValidation.IsAllowedUpload(file, maxImageBytes, maxVideoBytes, out var validationError))
        {
            return BadRequest(new { message = validationError });
        }

        var uploadsRoot = ContentMediaPaths.Root(config, env);
        Directory.CreateDirectory(uploadsRoot);

        var safeExt = Path.GetExtension(file.FileName).ToLowerInvariant();
        var storedFileName = $"{Guid.NewGuid():N}{safeExt}";
        var fullTargetPath = Path.GetFullPath(Path.Combine(uploadsRoot, storedFileName));

        // Path confinement check
        if (!fullTargetPath.StartsWith(uploadsRoot + Path.DirectorySeparatorChar, StringComparison.Ordinal))
        {
            return BadRequest(new { message = "Invalid target path." });
        }

        await using (var stream = System.IO.File.Create(fullTargetPath))
        {
            await file.CopyToAsync(stream);
        }

        var publicUrl = $"/uploads/{storedFileName}";
        var asset = new MediaAsset
        {
            Key = $"media-{Guid.NewGuid():N}",
            FileName = storedFileName,
            Title = string.IsNullOrWhiteSpace(title) ? Path.GetFileNameWithoutExtension(file.FileName) : title.Trim(),
            Url = publicUrl,
            Category = string.IsNullOrWhiteSpace(category) ? "uploaded" : category.Trim(),
            ContentType = file.ContentType,
            Size = file.Length,
            CreatedAt = DateTime.UtcNow
        };

        db.MediaAssets.Add(asset);
        await db.SaveChangesAsync();

        return Ok(new MediaAssetDto(asset.Key, asset.Title, asset.Url, asset.Category, new DateTimeOffset(asset.CreatedAt)));
    }

    [HttpGet("orders")]
    public async Task<ActionResult> ListOrders()
    {
        var orders = await db.Orders
            .AsNoTracking()
            .OrderByDescending(o => o.CreatedAtUtc)
            .Take(200)
            .Select(o => new
            {
                o.OrderNumber,
                o.CustomerName,
                o.Phone,
                o.GovernorateId,
                o.Address,
                o.Status,
                o.SubtotalEgp,
                o.ShippingEgp,
                o.TotalEgp,
                o.CreatedAtUtc
            })
            .ToListAsync();

        return Ok(orders);
    }

    [HttpPatch("orders/{orderNumber}/status")]
    public async Task<ActionResult> UpdateOrderStatus(string orderNumber, [FromBody] UpdateOrderStatusRequest request)
    {
        var allowedStatuses = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "confirmed", "preparing", "dispatched", "out-for-delivery", "delivered", "cancelled"
        };
        if (!allowedStatuses.Contains(request.Status))
        {
            return BadRequest(new { message = "Unsupported order status." });
        }

        var order = await db.Orders.FirstOrDefaultAsync(o => o.OrderNumber == orderNumber);
        if (order is null) return NotFound(new { message = "Order not found." });

        order.Status = request.Status.ToLowerInvariant();
        await db.SaveChangesAsync();
        return Ok(new { order.OrderNumber, order.Status });
    }

    private static string? GetString(JsonElement el, string prop) =>
        el.TryGetProperty(prop, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;

    private static int GetInt(JsonElement el, string prop, int fallback) =>
        el.TryGetProperty(prop, out var v) && v.TryGetInt32(out var i) ? i : fallback;

    private static bool GetBool(JsonElement el, string prop, bool fallback) =>
        el.TryGetProperty(prop, out var v) && (v.ValueKind == JsonValueKind.True || v.ValueKind == JsonValueKind.False)
            ? v.GetBoolean()
            : fallback;
}
