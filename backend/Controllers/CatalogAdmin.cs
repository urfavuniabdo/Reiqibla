using System.Text.RegularExpressions;
using iQibla.Api.Data;
using iQibla.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Controllers;

public record FamilyWrite(string Slug, string Name, string NameAr, string Category, decimal Price,
    string Currency, string? Description, int SortOrder = 0);
public record VariantWrite(string Slug, string Color, string ColorAr, string Swatch, string ImageUrl, int SortOrder = 0);
public record VariantDto(int Id, string Slug, string Color, string ColorAr, string Swatch, string ImageUrl, int SortOrder);
public record FamilyDto(int Id, string Slug, string Name, string NameAr, string Category, decimal Price,
    string Currency, string Description, List<VariantDto> Variants);

public partial class AdminController
{
    private static bool ValidSlug(string? value) =>
        value is { Length: > 0 and <= 120 } && Regex.IsMatch(value, "^[a-z0-9]+(?:-[a-z0-9]+)*$");

    private async Task<ActionResult> WriteFamily(int? id, FamilyWrite req)
    {
        if (req is null || !ValidSlug(req.Slug) || string.IsNullOrWhiteSpace(req.Name) || req.Name.Length > 160
            || string.IsNullOrWhiteSpace(req.NameAr) || req.NameAr.Length > 160 || req.Category is not ("watch" or "ring" or "other")
            || req.Price <= 0 || req.Price > 999999999 || req.Currency?.Length != 3 || (req.Description?.Length ?? 0) > 2000)
            return BadRequest(new { message = "Invalid family fields." });
        var row = id.HasValue ? await db.ProductFamilies.FindAsync(id.Value) : null;
        if (id.HasValue && row is null) return NotFound();
        if (await db.ProductFamilies.AnyAsync(x => x.Slug == req.Slug && (!id.HasValue || x.Id != id.Value)))
            return Conflict(new { message = "Family slug already exists." });
        if (row is null) { row = new ProductFamily { Key = req.Slug }; db.ProductFamilies.Add(row); }
        row.Slug = req.Slug; row.Name = req.Name.Trim(); row.NameAr = req.NameAr.Trim(); row.Category = req.Category;
        row.Price = req.Price; row.Currency = req.Currency.ToUpperInvariant(); row.Description = req.Description ?? "";
        row.SortOrder = req.SortOrder; row.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(new { row.Id, row.Slug, row.Name, row.NameAr, row.Category, row.Price, row.Currency, row.Description, row.SortOrder });
    }

    [HttpPut("families/{id:int}")]
    public Task<ActionResult> UpdateFamilyById(int id, [FromBody] FamilyWrite req) => WriteFamily(id, req);

    [HttpDelete("families/{id:int}")]
    public async Task<ActionResult> DeleteFamilyById(int id)
    {
        var row = await db.ProductFamilies.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id);
        if (row is null) return NotFound();
        await new ContentStore(db).ApplyAsync(new System.Text.Json.Nodes.JsonObject
        {
            ["deleteProducts"] = new System.Text.Json.Nodes.JsonArray(row.Key)
        });
        return NoContent();
    }

    private async Task<ActionResult> WriteVariant(int? id, int? familyId, VariantWrite req)
    {
        if (req is null || !ValidSlug(req.Slug) || string.IsNullOrWhiteSpace(req.Color) || req.Color.Length > 80
            || string.IsNullOrWhiteSpace(req.ColorAr) || req.ColorAr.Length > 80 || req.Swatch?.Length is not (4 or 7)
            || (req.ImageUrl?.Length ?? 0) > 500)
            return BadRequest(new { message = "Invalid variant fields." });
        var row = id.HasValue ? await db.ProductVariants.FindAsync(id.Value) : null;
        if (id.HasValue && row is null) return NotFound();
        if (familyId.HasValue && !await db.ProductFamilies.AnyAsync(x => x.Id == familyId.Value)) return NotFound();
        if (await db.ProductVariants.AnyAsync(x => x.Slug == req.Slug && (!id.HasValue || x.Id != id.Value)))
            return Conflict(new { message = "Variant slug already exists." });
        if (row is null)
        {
            row = new ProductVariant { FamilyId = familyId!.Value, Key = req.Slug };
            db.ProductVariants.Add(row);
        }
        row.Slug = req.Slug; row.Color = req.Color.Trim(); row.ColorAr = req.ColorAr.Trim();
        row.Swatch = req.Swatch; row.ImageUrl = req.ImageUrl ?? ""; row.SortOrder = req.SortOrder;
        await db.SaveChangesAsync();
        return Ok(new VariantDto(row.Id, row.Slug, row.Color, row.ColorAr, row.Swatch, row.ImageUrl, row.SortOrder));
    }

    [HttpPost("families/{id:int}/variants")]
    public Task<ActionResult> CreateVariant(int id, [FromBody] VariantWrite req) => WriteVariant(null, id, req);

    [HttpPut("variants/{id:int}")]
    public Task<ActionResult> UpdateVariant(int id, [FromBody] VariantWrite req) => WriteVariant(id, null, req);

    [HttpDelete("variants/{id:int}")]
    public async Task<ActionResult> DeleteVariant(int id)
    {
        var row = await db.ProductVariants.FindAsync(id);
        if (row is null) return NotFound();
        var familyKey = await db.ProductFamilies.Where(x => x.Id == row.FamilyId).Select(x => x.Key).SingleAsync();
        var extra = await db.ContentOverrides.SingleOrDefaultAsync(x => x.Page == "" && x.Kind == "variant" && x.Path == familyKey + "/" + row.Key && x.Prop == "");
        if (extra is not null) db.ContentOverrides.Remove(extra);
        db.ProductVariants.Remove(row);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
