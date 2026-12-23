using System.Text.Json;
using iQibla.Api.Data;
using iQibla.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Controllers;

[ApiController]
[Route("api")]
public class CmsController(AppDbContext db, ContentStore content) : ControllerBase
{
    [HttpGet("cms")]
    public async Task<ActionResult<CmsStateDto>> GetCms()
    {
        return Ok(await content.ReadAsync());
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
