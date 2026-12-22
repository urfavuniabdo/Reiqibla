using System.Text.Json;
using iQibla.Api.Data;
using iQibla.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Controllers;

[ApiController]
[Route("api")]
public class CmsController(AppDbContext db) : ControllerBase
{
    [HttpGet("cms")]
    public async Task<ActionResult<CmsStateDto>> GetCms()
    {
        var setting = await db.CmsSiteSettings.AsNoTracking().FirstOrDefaultAsync(s => s.Id == 1);
        var categories = await db.CmsCategories.AsNoTracking().OrderBy(c => c.SortOrder).ToListAsync();
        var products = await db.CmsProducts.AsNoTracking().OrderBy(p => p.SortOrder).ToListAsync();
        var sections = await db.CmsSections.AsNoTracking().OrderBy(s => s.PageKey).ThenBy(s => s.SortOrder).ToListAsync();
        var media = await db.CmsMediaAssets.AsNoTracking().OrderByDescending(m => m.CreatedAtUtc).ToListAsync();

        var theme = setting is not null
            ? JsonDocument.Parse(setting.ThemeJson).RootElement.Clone()
            : JsonDocument.Parse("{}").RootElement.Clone();

        var siteTexts = setting is not null
            ? JsonDocument.Parse(setting.SiteTextsJson).RootElement.Clone()
            : JsonDocument.Parse("{}").RootElement.Clone();

        return Ok(new CmsStateDto(
            Version: setting?.Version ?? 1,
            UpdatedAtIso: setting?.UpdatedAtUtc ?? DateTimeOffset.UtcNow,
            Theme: theme,
            SiteTexts: siteTexts,
            Categories: categories.Select(c => JsonDocument.Parse(c.PayloadJson).RootElement.Clone()).ToList(),
            Products: products.Select(p => JsonDocument.Parse(p.PayloadJson).RootElement.Clone()).ToList(),
            Sections: sections.Select(s => JsonDocument.Parse(s.PayloadJson).RootElement.Clone()).ToList(),
            Media: media.Select(m => new MediaAssetDto(m.Id, m.Title, m.Url, m.Category, m.CreatedAtUtc)).ToList()
        ));
    }

    [HttpPost("orders")]
    public async Task<ActionResult> CreateOrder([FromBody] CreateOrderRequest request)
    {
        var orderNumber = $"IQB-{DateTime.UtcNow:yyMMdd}-{Random.Shared.Next(1000, 9999)}";
        decimal subtotal = 0, shipping = 0, total = 0;

        if (request.Payload.TryGetProperty("subtotalEgp", out var subEl) && subEl.TryGetDecimal(out var s)) subtotal = s;
        if (request.Payload.TryGetProperty("shippingEgp", out var shipEl) && shipEl.TryGetDecimal(out var sh)) shipping = sh;
        if (request.Payload.TryGetProperty("totalEgp", out var totEl) && totEl.TryGetDecimal(out var t)) total = t;

        var entity = new OrderEntity
        {
            OrderNumber = orderNumber,
            CustomerName = request.FullName.Trim(),
            Phone = request.Phone.Trim(),
            GovernorateId = request.GovernorateId.Trim(),
            Address = request.Address.Trim(),
            Notes = request.Notes?.Trim(),
            Status = "confirmed",
            SubtotalEgp = subtotal,
            ShippingEgp = shipping,
            TotalEgp = total,
            PayloadJson = request.Payload.GetRawText(),
            CreatedAtUtc = DateTimeOffset.UtcNow
        };

        db.Orders.Add(entity);
        await db.SaveChangesAsync();

        return Ok(new { orderNumber = entity.OrderNumber, status = entity.Status, createdAtIso = entity.CreatedAtUtc });
    }

    [HttpGet("orders/{orderNumber}")]
    public async Task<ActionResult> TrackOrder(string orderNumber)
    {
        var normalized = orderNumber.Trim().ToUpperInvariant();
        var order = await db.Orders.AsNoTracking().FirstOrDefaultAsync(o => o.OrderNumber.ToUpper() == normalized);
        if (order is null)
        {
            return NotFound(new { message = "Order not found." });
        }

        return Ok(new
        {
            orderNumber = order.OrderNumber,
            status = order.Status,
            subtotalEgp = order.SubtotalEgp,
            shippingEgp = order.ShippingEgp,
            totalEgp = order.TotalEgp,
            createdAtIso = order.CreatedAtUtc
        });
    }
}
