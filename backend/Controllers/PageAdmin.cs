using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using iQibla.Api.Data;
using iQibla.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Controllers;

public partial class AdminController
{
    private async Task<ActionResult> WriteReferencePage(string slug, JsonObject input)
    {
        static string Text(JsonObject o, string key) => o[key]?.ToString() ?? "";
        var title = Text(input, "title");
        if (!Regex.IsMatch(slug, "^[a-z0-9][a-z0-9.-]{0,79}$") || title.Length > 160
            || input["sections"] is not JsonArray incoming || incoming.Count > 100)
            return BadRequest(new { message = "Invalid page." });
        var allowed = new[] { "text", "hero", "image", "button", "product-list" };
        if (incoming.Any(s => s is not JsonObject o || !allowed.Contains(Text(o, "type"))
            || Text(o, "heading").Length > 160 || Text(o, "body").Length > 12000
            || Text(o, "mediaUrl").Length > 500 || Text(o, "linkUrl").Length > 500))
            return BadRequest(new { message = "Invalid section." });

        var state = await new ContentStore(db).ReadAsync();
        var old = state.Sections.Select(s => JsonNode.Parse(s.GetRawText())!.AsObject())
            .Where(s => Text(s, "pageKey") == slug).OrderBy(s => (int?)s["sortOrder"] ?? 0).ToList();
        var sections = new JsonArray();
        for (var i = 0; i < incoming.Count; i++)
        {
            var item = (JsonObject)incoming[i]!;
            var section = i < old.Count ? (JsonObject)old[i].DeepClone() : new JsonObject
            {
                ["id"] = $"page-{slug}-{Guid.NewGuid():N}", ["pageKey"] = slug,
                ["tone"] = "light", ["eyebrow"] = new JsonObject { ["ar"] = "", ["en"] = "" },
                ["headline"] = new JsonObject(), ["body"] = new JsonObject()
            };
            section["layout"] = Text(item, "type") switch
            {
                "hero" => "hero-dark", "text" => "editorial-text", "button" => "cta-banner",
                "product-list" => "promo-grid-item", _ => "split-showcase"
            };
            section["headline"]!["ar"] = Text(item, "heading");
            section["headline"]!["en"] ??= Text(item, "heading");
            section["body"]!["ar"] = Text(item, "body");
            section["body"]!["en"] ??= Text(item, "body");
            section["sortOrder"] = i;
            section["visible"] = item["isVisible"]?.GetValue<bool>() ?? true;
            var media = Text(item, "mediaUrl");
            section["image"] = media;
            section["media"] = new JsonArray();
            if (media.Length > 0) section["media"]!.AsArray().Add(media);
            var link = Text(item, "linkUrl");
            if (link.Length > 0)
            {
                section["primaryCta"] ??= new JsonObject
                {
                    ["label"] = new JsonObject { ["ar"] = "المزيد", ["en"] = "Learn more" }, ["style"] = "primary"
                };
                section["primaryCta"]!["targetRoute"] = link;
            }
            else section.Remove("primaryCta");
            sections.Add(section);
        }
        var deleted = new JsonArray();
        foreach (var section in old.Skip(incoming.Count)) deleted.Add(Text(section, "id"));
        await new ContentStore(db).ApplyAsync(new JsonObject { ["sections"] = sections, ["deleteSections"] = deleted });
        var page = await db.Pages.Include(p => p.Sections).SingleOrDefaultAsync(p => p.Slug == slug);
        if (page is null) { page = new SitePage { Slug = slug }; db.Pages.Add(page); }
        page.Title = string.IsNullOrWhiteSpace(title) ? slug : title;
        await db.SaveChangesAsync();
        return Ok(new { page.Slug, page.Title, page.SortOrder, Sections = page.Sections.OrderBy(s => s.SortOrder).Select(ContentViews.Section) });
    }
}
