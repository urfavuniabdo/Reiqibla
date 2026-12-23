using System.Text.Json;
using System.Text.Json.Nodes;
using iQibla.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Controllers;

public partial class AdminController
{
    [HttpPut("content")]
    public async Task<ActionResult> UpdateContent([FromBody] JsonObject changes)
    {
        try
        {
            if (changes.ContainsKey("global") || changes.ContainsKey("pages") || changes.ContainsKey("prices") || changes.ContainsKey("reel"))
            {
                await new ContentScopes(db).ReplaceAsync(changes);
                return Ok(new { ok = true });
            }
            await new ContentStore(db).ApplyAsync(changes);
            return Ok(new { ok = true });
        }
        catch (ArgumentException e) { return BadRequest(new { message = e.Message }); }
    }

    [HttpPut("site-config")]
    public async Task<ActionResult> UpdateSiteConfig([FromBody] JsonObject config)
    {
        if (config.ContainsKey("theme") || config.ContainsKey("siteTexts")) return await UpdateContent(config);
        try
        {
            await new ContentStore(db).WriteConfigAsync(config);
            return Ok(new { ok = true });
        }
        catch (ArgumentException e) { return BadRequest(new { message = e.Message }); }
    }

    [HttpPost("families")]
    public async Task<ActionResult> CreateFamily([FromBody] JsonObject product)
    {
        if (product["name"] is JsonValue)
        {
            try { return await WriteFamily(null, product.Deserialize<FamilyWrite>(JsonSerializerOptions.Web)!); }
            catch (JsonException) { return BadRequest(new { message = "Invalid family." }); }
        }
        return await UpdateContent(new JsonObject { ["products"] = new JsonArray(product.DeepClone()) });
    }

    [HttpPut("families/by-key/{key}")]
    public Task<ActionResult> UpdateFamily(string key, [FromBody] JsonObject product)
    {
        if (product["id"]?.GetValue<string>() != key)
            return Task.FromResult<ActionResult>(BadRequest(new { message = "Product key does not match." }));
        return UpdateContent(new JsonObject { ["products"] = new JsonArray(product.DeepClone()) });
    }

    [HttpDelete("families/by-key/{key}")]
    public Task<ActionResult> DeleteFamily(string key) =>
        UpdateContent(new JsonObject { ["deleteProducts"] = new JsonArray(key) });

    [HttpPut("pages/{slug}")]
    public async Task<ActionResult> UpdatePage(string slug, [FromBody] JsonObject page)
    {
        if (page.ContainsKey("title") || (page["sections"] is JsonArray referenceSections &&
            referenceSections.OfType<JsonObject>().Any(s => !s.ContainsKey("pageKey"))))
            return await WriteReferencePage(slug, page);
        if (page["sections"] is JsonArray sections &&
            sections.OfType<JsonObject>().Any(s => s["pageKey"]?.GetValue<string>() != slug))
            return BadRequest(new { message = "Page key does not match." });
        return await UpdateContent(page);
    }

    [HttpGet("pages")]
    public async Task<ActionResult> ListPages() =>
        Ok((await db.Pages.AsNoTracking().Include(p => p.Sections).OrderBy(p => p.SortOrder).ToListAsync())
            .Select(p => new { p.Id, p.Slug, p.Title, Sections = p.Sections.OrderBy(s => s.SortOrder).Select(ContentViews.Section) }));

    [HttpGet("families")]
    public async Task<ActionResult> ListFamilies() =>
        Ok(await ContentViews.Families(db, includeHidden: true));

    [HttpGet("media")]
    public async Task<ActionResult> ListMedia(int? take, string? type)
    {
        var query = db.MediaAssets.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(type)) query = query.Where(x => x.ContentType.StartsWith(type));
        return Ok(await query.OrderByDescending(x => x.CreatedAt).Take(Math.Clamp(take ?? 200, 1, 1000)).ToListAsync());
    }
}
