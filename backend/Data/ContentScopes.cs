using System.Text.Json.Nodes;
using iQibla.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Data;

// Stores the reference API's page-scoped content documents alongside catalog data.
public sealed class ContentScopes(AppDbContext db)
{
    private static readonly JsonObject CopyDefaults = LoadCopyDefaults();

    private static JsonObject LoadCopyDefaults()
    {
        using var stream = typeof(ContentScopes).Assembly.GetManifestResourceStream("iQibla.Api.Seed.copy-defaults.json")
            ?? throw new InvalidOperationException("Copy defaults are missing.");
        return JsonNode.Parse(stream)!.AsObject();
    }

    public async Task<JsonObject> ReadAsync(string? page)
    {
        var root = new JsonObject
        {
            ["global"] = new JsonObject(), ["pages"] = new JsonObject(),
            ["prices"] = new JsonObject(), ["reel"] = new JsonObject()
        };
        var rows = await db.ContentOverrides.AsNoTracking().Where(x => x.Kind.StartsWith("ref-")
            && (x.Page == "" || page == null || page == "" || x.Page == page)).ToListAsync();
        foreach (var row in rows)
        {
            if (row.Kind == "ref-text" && row.Page == "" && CopyDefaults.ContainsKey(row.Path)) continue;
            if (row.Kind == "ref-price") { root["prices"]![row.Path] = JsonNode.Parse(row.Value); continue; }
            if (row.Kind == "ref-reel")
            {
                var reels = (JsonObject)root["reel"]!;
                if (reels[row.Path] is not JsonObject shot) reels[row.Path] = shot = new();
                shot[row.Prop] = JsonNode.Parse(row.Value);
                continue;
            }
            var scope = (JsonObject)root["global"]!;
            if (row.Page != "")
            {
                var pages = (JsonObject)root["pages"]!;
                if (pages[row.Page] is not JsonObject existing) pages[row.Page] = existing = new();
                scope = existing;
            }
            var value = JsonNode.Parse(row.Value);
            if (row.Kind == "ref-hide")
            {
                if (scope["hide"] is not JsonArray hidden) scope["hide"] = hidden = new();
                hidden.Add(row.Path);
            }
            else if (row.Kind == "ref-css") scope["css"] = value;
            else
            {
                var mapName = row.Kind switch { "ref-attr" => "attrs", "ref-style" => "style", "ref-var" => "vars", _ => "text" };
                if (scope[mapName] is not JsonObject map) scope[mapName] = map = new();
                if (row.Kind is "ref-attr" or "ref-style")
                {
                    if (map[row.Path] is not JsonObject props) map[row.Path] = props = new();
                    props[row.Prop] = value;
                }
                else map[row.Path] = value;
            }
        }
        var copyRows = await db.ContentOverrides.AsNoTracking().Where(x => x.Kind == "copy" && x.Page == "").ToListAsync();
        if (copyRows.Count > 0 && root["global"] is JsonObject global)
        {
            if (global["text"] is not JsonObject text) global["text"] = text = new();
            foreach (var row in copyRows)
                if (CopyDefaults.ContainsKey(row.Path) && JsonNode.Parse(row.Value) is JsonObject value && value["ar"] is JsonNode ar)
                    text[row.Path] = ar.DeepClone();
        }
        return root;
    }

    public async Task ReplaceAsync(JsonObject body)
    {
        var rows = new List<ContentOverride>();
        void Add(string page, string kind, string path, string prop, JsonNode? value)
        {
            if (page.Length > 80 || path.Length > 400 || prop.Length > 80) throw new ArgumentException("Content path is too long.");
            rows.Add(new ContentOverride { Page = page, Kind = "ref-" + kind, Path = path, Prop = prop, Value = value?.ToJsonString() ?? "null" });
        }
        void Scope(string page, JsonObject? scope)
        {
            if (scope is null) return;
            foreach (var (mapName, kind) in new[] { ("text", "text"), ("vars", "var"), ("attrs", "attr"), ("style", "style") })
            {
                if (scope[mapName] is not JsonObject map) continue;
                foreach (var (path, value) in map)
                {
                    if (kind is "attr" or "style")
                    {
                        if (value is JsonObject props)
                            foreach (var (prop, entry) in props) Add(page, kind, path, prop, entry);
                    }
                    else Add(page, kind, path, "", value);
                }
            }
            if (scope["hide"] is JsonArray hidden)
                foreach (var path in hidden) if (path?.GetValue<string>() is string key) Add(page, "hide", key, "", null);
            if (scope["css"] is JsonNode css) Add(page, "css", "", "", css);
        }
        Scope("", body["global"] as JsonObject);
        if (body["pages"] is JsonObject pages)
            foreach (var (page, scope) in pages) Scope(page, scope as JsonObject);
        if (body["prices"] is JsonObject prices)
            foreach (var (key, value) in prices) Add("", "price", key, "", value);
        if (body["reel"] is JsonObject reels)
            foreach (var (shot, frames) in reels)
                if (frames is JsonObject frameMap)
                    foreach (var (frame, value) in frameMap) Add("", "reel", shot, frame, value);
        if (rows.GroupBy(x => (x.Page, x.Kind, x.Path, x.Prop)).Any(g => g.Count() > 1))
            throw new ArgumentException("Duplicate content path.");

        await db.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            await using var transaction = await db.Database.BeginTransactionAsync();
            var previous = await db.ContentOverrides.Where(x => x.Kind == "ref-text" && x.Page == "").ToListAsync();
            var copies = (await db.ContentOverrides.Where(x => x.Kind == "copy" && x.Page == "" && x.Prop == "").ToListAsync())
                .ToDictionary(x => x.Path);
            var incoming = rows.Where(x => x.Kind == "ref-text" && x.Page == "" && CopyDefaults.ContainsKey(x.Path))
                .ToDictionary(x => x.Path);
            foreach (var old in previous.Where(x => CopyDefaults.ContainsKey(x.Path) && !incoming.ContainsKey(x.Path)))
            {
                if (!copies.TryGetValue(old.Path, out var copy) || JsonNode.Parse(copy.Value) is not JsonObject value) continue;
                var original = CopyDefaults[old.Path]!.AsObject();
                if (value["ar"]?.ToJsonString() == old.Value)
                {
                    value["ar"] = original["ar"]?.DeepClone();
                    copy.Value = value.ToJsonString();
                }
            }
            foreach (var (path, entry) in incoming)
            {
                var value = copies.TryGetValue(path, out var copy) ? JsonNode.Parse(copy.Value)!.AsObject()
                    : CopyDefaults[path]!.DeepClone().AsObject();
                value["ar"] = JsonNode.Parse(entry.Value);
                if (copy is null)
                {
                    copy = new ContentOverride { Kind = "copy", Path = path };
                    db.ContentOverrides.Add(copy);
                }
                copy.Value = value.ToJsonString();
            }
            db.ContentOverrides.RemoveRange(db.ContentOverrides.Where(x => x.Kind.StartsWith("ref-")));
            await db.SaveChangesAsync();
            db.ContentOverrides.AddRange(rows);
            await db.SaveChangesAsync();
            await transaction.CommitAsync();
        });
    }
}
