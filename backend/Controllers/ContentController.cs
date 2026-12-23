using iQibla.Api.Data;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Controllers;

public static class ContentViews
{
    public static object Section(iQibla.Api.Models.ContentSection s) => new
    {
        Type = s.Type switch { "hero-dark" => "hero", "editorial-text" => "text", "cta-banner" => "button", "promo-grid-item" => "product-list", _ => "image" },
        s.Heading, s.Body, s.MediaUrl, s.LinkUrl, s.IsVisible, s.SortOrder
    };
    public static Task<List<FamilyDto>> Families(AppDbContext db, bool includeHidden) =>
        db.ProductFamilies.AsNoTracking().Where(x => includeHidden || x.IsActive)
            .OrderBy(x => x.SortOrder)
            .Select(x => new FamilyDto(x.Id, x.Slug, x.Name, x.NameAr, x.Category, x.Price, x.Currency, x.Description,
                x.Variants.Where(v => includeHidden || v.IsActive).OrderBy(v => v.SortOrder)
                    .Select(v => new VariantDto(v.Id, v.Slug, v.Color, v.ColorAr, v.Swatch, v.ImageUrl, v.SortOrder)).ToList())).ToListAsync();
}

[ApiController]
[Route("api")]
public class ContentController(AppDbContext db) : ControllerBase
{
    [HttpGet("health")]
    public async Task<ActionResult> Health() => await db.Database.CanConnectAsync()
        ? Ok(new { status = "ok" }) : StatusCode(503, new { status = "unavailable" });
    [HttpGet("content/{page?}")]
    public async Task<ActionResult> GetContent(string? page) => Ok(await new ContentScopes(db).ReadAsync(page));

    [HttpGet("site-config")]
    public async Task<ActionResult> SiteConfig() => Ok(await new ContentStore(db).ReadConfigAsync());

    [HttpGet("catalog")]
    public async Task<ActionResult> Catalog()
    {
        var families = await ContentViews.Families(db, false);
        var products = families.SelectMany(f => f.Variants.Select(v => new
        {
            slug = v.Slug, name = f.Name, ar = f.NameAr, color = v.ColorAr, dot = v.Swatch,
            price = f.Price, cur = f.Currency, img = v.ImageUrl,
            tag = f.Category == "watch" ? "ساعة" : f.Category == "ring" ? "خاتم" : "منتج آخر",
            category = f.Category, familySlug = f.Slug, familyName = f.NameAr
        }));
        return Ok(new { families, products, generatedAt = DateTime.UtcNow });
    }

    [HttpGet("pages/{slug}")]
    public async Task<ActionResult> Page(string slug)
    {
        var page = await db.Pages.AsNoTracking().Include(p => p.Sections).SingleOrDefaultAsync(p => p.Slug == slug);
        return Ok(page is null ? null : new { page.Slug, page.Title, Sections = page.Sections.Where(s => s.IsVisible).OrderBy(s => s.SortOrder).Select(ContentViews.Section) });
    }

    [HttpGet("media")]
    public async Task<ActionResult> Media(string? prefix)
    {
        var query = db.MediaAssets.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(prefix)) query = query.Where(x => x.Url.StartsWith("/uploads/" + prefix.TrimStart('/')));
        return Ok(await query.OrderBy(x => x.FileName)
            .Select(x => new { x.FileName, x.Url, x.ContentType, x.Size }).ToListAsync());
    }
}
