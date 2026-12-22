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
public class AdminController(AppDbContext db, IConfiguration config, IWebHostEnvironment env) : ControllerBase
{
    /// <summary>
    /// Atomically persists the entire CMS snapshot (theme, texts, categories, products, sections, media metadata).
    /// Matches PUT /api/admin/cms in the React Admin Studio.
    /// </summary>
    [HttpPut("cms")]
    public async Task<ActionResult<CmsStateDto>> SaveFullCms([FromBody] CmsStateDto dto)
    {
        await using var tx = await db.Database.BeginTransactionAsync();

        // 1. Site settings (Theme + SiteTexts)
        var setting = await db.CmsSiteSettings.FirstOrDefaultAsync(s => s.Id == 1);
        if (setting is null)
        {
            setting = new CmsSiteSetting { Id = 1 };
            db.CmsSiteSettings.Add(setting);
        }
        setting.Version = dto.Version + 1;
        setting.ThemeJson = dto.Theme.GetRawText();
        setting.SiteTextsJson = dto.SiteTexts.GetRawText();
        setting.UpdatedAtUtc = DateTimeOffset.UtcNow;

        // 2. Replace Categories
        await db.CmsCategories.ExecuteDeleteAsync();
        for (var i = 0; i < dto.Categories.Count; i++)
        {
            var el = dto.Categories[i];
            var id = GetString(el, "id") ?? $"cat-{i}";
            var slug = GetString(el, "slug") ?? id;
            db.CmsCategories.Add(new CmsCategoryEntity
            {
                Id = id,
                Slug = slug,
                SortOrder = GetInt(el, "sortOrder", i),
                Visible = GetBool(el, "visible", true),
                PayloadJson = el.GetRawText(),
                UpdatedAtUtc = DateTimeOffset.UtcNow
            });
        }

        // 3. Replace Products
        await db.CmsProducts.ExecuteDeleteAsync();
        for (var i = 0; i < dto.Products.Count; i++)
        {
            var el = dto.Products[i];
            var id = GetString(el, "id") ?? $"prod-{i}";
            var slug = GetString(el, "slug") ?? id;
            db.CmsProducts.Add(new CmsProductEntity
            {
                Id = id,
                Slug = slug,
                Category = GetString(el, "category") ?? "qwatch",
                Featured = GetBool(el, "featured", false),
                Visible = GetBool(el, "visible", true),
                SortOrder = GetInt(el, "sortOrder", i),
                PayloadJson = el.GetRawText(),
                UpdatedAtUtc = DateTimeOffset.UtcNow
            });
        }

        // 4. Replace Sections
        await db.CmsSections.ExecuteDeleteAsync();
        for (var i = 0; i < dto.Sections.Count; i++)
        {
            var el = dto.Sections[i];
            var id = GetString(el, "id") ?? $"sec-{i}";
            db.CmsSections.Add(new CmsSectionEntity
            {
                Id = id,
                PageKey = GetString(el, "pageKey") ?? "home",
                Layout = GetString(el, "layout") ?? "split-showcase",
                SortOrder = GetInt(el, "sortOrder", i),
                Visible = GetBool(el, "visible", true),
                PayloadJson = el.GetRawText(),
                UpdatedAtUtc = DateTimeOffset.UtcNow
            });
        }

        // 5. Sync Media metadata (validate URLs)
        await db.CmsMediaAssets.ExecuteDeleteAsync();
        foreach (var m in dto.Media)
        {
            if (!UrlValidation.IsSafeUrl(m.Url)) continue;
            db.CmsMediaAssets.Add(new CmsMediaAsset
            {
                Id = m.Id,
                Title = m.Title,
                Url = m.Url,
                Category = m.Category,
                CreatedAtUtc = m.CreatedAtIso
            });
        }

        await db.SaveChangesAsync();
        await tx.CommitAsync();

        return Ok(dto with { Version = setting.Version, UpdatedAtIso = setting.UpdatedAtUtc });
    }

    [HttpPost("media/upload")]
    [RequestSizeLimit(5 * 1024 * 1024)]
    public async Task<ActionResult<MediaAssetDto>> UploadMedia(
        IFormFile file,
        [FromForm] string? title,
        [FromForm] string? category
    )
    {
        var maxBytes = config.GetValue<long>("Media:MaxFileSizeBytes", 5 * 1024 * 1024);
        if (!UrlValidation.IsAllowedUpload(file, maxBytes, out var validationError))
        {
            return BadRequest(new { message = validationError });
        }

        var folderName = config["Media:UploadsFolder"] ?? "uploads";
        var uploadsRoot = Path.GetFullPath(Path.Combine(env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot"), folderName));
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

        var publicUrl = $"/{folderName.Trim('/')}/{storedFileName}";
        var asset = new CmsMediaAsset
        {
            Id = $"media-{Guid.NewGuid():N}",
            Title = string.IsNullOrWhiteSpace(title) ? Path.GetFileNameWithoutExtension(file.FileName) : title.Trim(),
            Url = publicUrl,
            Category = string.IsNullOrWhiteSpace(category) ? "uploaded" : category.Trim(),
            ContentType = file.ContentType,
            FileSizeBytes = file.Length,
            CreatedAtUtc = DateTimeOffset.UtcNow
        };

        db.CmsMediaAssets.Add(asset);
        await db.SaveChangesAsync();

        return Ok(new MediaAssetDto(asset.Id, asset.Title, asset.Url, asset.Category, asset.CreatedAtUtc));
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
