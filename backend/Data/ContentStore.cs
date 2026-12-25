using System.Text.Json;
using System.Text.Json.Nodes;
using iQibla.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Data;

// The catalog and page sections are relational. Additional storefront fields and
// site settings are stored as named content overrides, as in the reference site.
public sealed class ContentStore(AppDbContext db, IConfiguration? config = null, IHostEnvironment? env = null, ILogger<ContentStore>? logger = null)
{
    private static JsonObject Object(string json) => JsonNode.Parse(json) as JsonObject ?? new();
    private static string Text(JsonNode? node, string fallback = "") =>
        node is JsonValue value && value.TryGetValue<string>(out var text) ? text : fallback;
    private static int Number(JsonNode? node, int fallback = 0) =>
        node is JsonValue value && value.TryGetValue<int>(out var number) ? number : fallback;
    private static decimal Money(JsonNode? node) =>
        node is JsonValue value && value.TryGetValue<decimal>(out var number) ? number : 0;
    private static bool Flag(JsonNode? node, bool fallback = true) =>
        node is JsonValue value && value.TryGetValue<bool>(out var flag) ? flag : fallback;
    private static JsonObject Child(JsonObject parent, string key) =>
        parent[key] as JsonObject ?? new JsonObject();
    private static JsonElement Element(JsonNode? node) =>
        JsonSerializer.SerializeToElement(node ?? new JsonObject());

    private async Task SetOverride(string kind, string path, JsonNode value)
    {
        var row = db.ContentOverrides.Local.FirstOrDefault(x => x.Page == "" && x.Kind == kind && x.Path == path && x.Prop == "")
            ?? await db.ContentOverrides.FirstOrDefaultAsync(x => x.Page == "" && x.Kind == kind && x.Path == path && x.Prop == "");
        if (row is null)
        {
            row = new ContentOverride { Kind = kind, Path = path };
            db.ContentOverrides.Add(row);
        }
        row.Value = value.ToJsonString();
    }

    private async Task RemoveOverride(string kind, string path)
    {
        var row = await db.ContentOverrides.FirstOrDefaultAsync(x => x.Page == "" && x.Kind == kind && x.Path == path && x.Prop == "");
        if (row is not null) db.ContentOverrides.Remove(row);
    }

    public async Task<JsonObject> ReadConfigAsync()
    {
        var config = new JsonObject();
        var rows = await db.ContentOverrides.AsNoTracking().Where(x => x.Page == "" && x.Kind == "config" && x.Prop == "").ToListAsync();
        foreach (var row in rows)
            if (row.Path != "contentSchemaVersion") config[row.Path] = JsonNode.Parse(row.Value);
        config["siteTexts"] = JsonNode.Parse((await ReadAsync()).SiteTexts.GetRawText());
        return config;
    }

    public async Task WriteConfigAsync(JsonObject config)
    {
        if (config.Any(x => x.Key.Length > 80 || x.Key == "contentSchemaVersion" || x.Value is null))
            throw new ArgumentException("Invalid configuration document.");
        await db.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            await using var transaction = await db.Database.BeginTransactionAsync();
            foreach (var (key, value) in config)
                if (value is not null) await SetOverride("config", key, value.DeepClone());
            await db.SaveChangesAsync();
            await transaction.CommitAsync();
        });
    }

    private static string CategoryToStore(string category) => category switch
    {
        "qwatch" => "watch",
        "zikr-ring" => "ring",
        _ => "other"
    };
    private static string CategoryToClient(string category) => category switch
    {
        "watch" => "qwatch",
        "ring" => "zikr-ring",
        _ => "accessory"
    };

    public async Task<CmsStateDto> ReadAsync()
    {
        var overrides = (await db.ContentOverrides.AsNoTracking().Where(x => x.Page == "" && x.Prop == ""
            && (x.Kind == "config" || x.Kind == "copy" || x.Kind == "product" || x.Kind == "variant" || x.Kind == "section" || x.Kind == "category")).ToListAsync())
            .ToDictionary(x => (x.Kind, x.Path), x => Object(x.Value));
        JsonObject Detail(string kind, string path) =>
            overrides.TryGetValue((kind, path), out var value) ? (JsonObject)value.DeepClone() : new();
        JsonObject Config(string path) => Detail("config", path);

        var families = await db.ProductFamilies.AsNoTracking().Include(x => x.Variants)
            .OrderBy(x => x.SortOrder).ToListAsync();
        var products = new List<JsonElement>();
        foreach (var family in families.Where(x => x.Variants.Count > 0))
        {
            var item = Detail("product", family.Key);
            var name = new JsonObject { ["ar"] = family.NameAr, ["en"] = family.Name };
            var descriptionDefault = new JsonObject { ["ar"] = family.Description, ["en"] = family.Description };
            item["tagline"] ??= name.DeepClone();
            item["editorialIntro"] ??= descriptionDefault.DeepClone();
            item["shortDescription"] ??= descriptionDefault.DeepClone();
            item["code"] ??= family.Name;
            item["featured"] ??= false;
            foreach (var field in new[] { "gallery", "highlights", "featureStories", "specs", "inTheBox", "compatibleAccessoryIds", "relatedProductIds", "faqs" })
                item[field] ??= new JsonArray();
            item["id"] = family.Key;
            item["slug"] = family.Slug;
            item["name"] = new JsonObject { ["ar"] = family.NameAr, ["en"] = family.Name };
            item["category"] = CategoryToClient(family.Category);
            item["visible"] = family.IsActive;
            item["sortOrder"] = family.SortOrder;
            var description = Child(item, "shortDescription");
            description["en"] = family.Description;
            item["shortDescription"] = description.Parent is null ? description : description.DeepClone();
            var variants = new JsonArray();
            foreach (var variant in family.Variants.OrderBy(x => x.SortOrder))
            {
                var value = Detail("variant", family.Key + "/" + variant.Key);
                value["sku"] ??= variant.Slug;
                value["imageStyle"] ??= "editorial";
                value["availability"] ??= variant.IsActive ? "in-stock" : "coming-soon";
                value["id"] = variant.Key;
                value["colorName"] = new JsonObject { ["ar"] = variant.ColorAr, ["en"] = variant.Color };
                value["colorHex"] = variant.Swatch;
                value["image"] = variant.ImageUrl;
                value["priceEgp"] = family.Price;
                variants.Add(value);
            }
            item["variants"] = variants;
            products.Add(Element(item));
        }

        var pages = await db.Pages.AsNoTracking().Include(x => x.Sections).ToListAsync();
        var sections = new List<JsonElement>();
        foreach (var page in pages)
        foreach (var section in page.Sections.OrderBy(x => x.SortOrder))
        {
            var item = Detail("section", section.Key);
            item["id"] = section.Key;
            item["pageKey"] = page.Slug;
            item["layout"] = section.Type;
            item["sortOrder"] = section.SortOrder;
            item["visible"] = section.IsVisible;
            var heading = Child(item, "headline");
            heading["ar"] = section.Heading;
            item["headline"] = heading.Parent is null ? heading : heading.DeepClone();
            var body = Child(item, "body");
            body["ar"] = section.Body;
            item["body"] = body.Parent is null ? body : body.DeepClone();
            if (section.MediaUrl.Length > 0) item["image"] = section.MediaUrl;
            if (item["primaryCta"] is JsonObject cta) cta["targetRoute"] = section.LinkUrl;
            sections.Add(Element(item));
        }
        var categories = overrides.Where(x => x.Key.Item1 == "category")
            .Select(x => Element(x.Value)).OrderBy(x => x.GetProperty("sortOrder").GetInt32()).ToList();
        var media = await db.MediaAssets.AsNoTracking().OrderByDescending(x => x.CreatedAt).ToListAsync();
        var siteTexts = Config("siteTexts");
        var copy = new JsonObject();
        foreach (var entry in overrides.Where(x => x.Key.Item1 == "copy"))
            copy[entry.Key.Item2] = entry.Value.DeepClone();
        if (copy.Count > 0) siteTexts["copyOverrides"] = copy;
        return new CmsStateDto(1, DateTimeOffset.UtcNow, Element(Config("theme")), Element(siteTexts),
            categories, products, sections,
            media.Select(x => new MediaAssetDto(x.Key, x.Title, x.Url, x.Category, new DateTimeOffset(DateTime.SpecifyKind(x.CreatedAt, DateTimeKind.Utc)))).ToList());
    }

    private async Task SaveProduct(JsonObject input)
    {
        var key = Text(input["id"]);
        var slug = Text(input["slug"]);
        if (key.Length is 0 or > 120 || slug.Length is 0 or > 120 || input["variants"] is not JsonArray variants || variants.Count == 0)
            throw new ArgumentException("Invalid product.");
        var row = await db.ProductFamilies.Include(x => x.Variants).SingleOrDefaultAsync(x => x.Key == key);
        if (row is null) { row = new ProductFamily { Key = key }; db.ProductFamilies.Add(row); }
        row.Slug = slug;
        row.Name = Text(Child(input, "name")["en"]);
        row.NameAr = Text(Child(input, "name")["ar"]);
        row.Category = CategoryToStore(Text(input["category"]));
        row.Price = Money(ChildVariant(variants)["priceEgp"]);
        row.Currency = "EGP";
        row.Description = Text(Child(input, "shortDescription")["en"]);
        row.IsActive = Flag(input["visible"]);
        row.SortOrder = Number(input["sortOrder"]);
        row.UpdatedAt = DateTime.UtcNow;
        var keys = variants.OfType<JsonObject>().Select(v => Text(v["id"])).ToHashSet();
        foreach (var old in row.Variants.Where(v => !keys.Contains(v.Key)).ToList())
        {
            db.ProductVariants.Remove(old);
            await RemoveOverride("variant", key + "/" + old.Key);
        }
        for (var i = 0; i < variants.Count; i++)
        {
            if (variants[i] is not JsonObject variant) throw new ArgumentException("Invalid variant.");
            var variantKey = Text(variant["id"]);
            var variantSlug = key + "--" + variantKey;
            if (variantKey.Length is 0 or > 120 || variantSlug.Length > 120) throw new ArgumentException("Invalid variant key.");
            var v = row.Variants.FirstOrDefault(x => x.Key == variantKey);
            if (v is null) { v = new ProductVariant { Key = variantKey, Slug = variantSlug }; row.Variants.Add(v); }
            var color = Child(variant, "colorName");
            v.Color = Text(color["en"]); v.ColorAr = Text(color["ar"]);
            v.Swatch = Text(variant["colorHex"], "#777777"); v.ImageUrl = Text(variant["image"]);
            v.SortOrder = i;
            v.IsActive = Text(variant["availability"]) != "coming-soon";
            var extra = (JsonObject)variant.DeepClone();
            foreach (var field in new[] { "id", "colorName", "colorHex", "image", "priceEgp" }) extra.Remove(field);
            await SetOverride("variant", key + "/" + variantKey, extra);
        }
        var details = (JsonObject)input.DeepClone();
        foreach (var field in new[] { "id", "slug", "name", "category", "visible", "sortOrder", "variants" }) details.Remove(field);
        Child(details, "shortDescription").Remove("en");
        await SetOverride("product", key, details);
    }

    private static JsonObject ChildVariant(JsonArray variants) => variants[0] as JsonObject ?? new();

    private async Task DeleteProduct(string key)
    {
        var row = await db.ProductFamilies.Include(x => x.Variants).SingleOrDefaultAsync(x => x.Key == key);
        if (row is null) return;
        foreach (var variant in row.Variants) await RemoveOverride("variant", key + "/" + variant.Key);
        await RemoveOverride("product", key);
        db.ProductFamilies.Remove(row);
    }

    private async Task SaveSection(JsonObject input)
    {
        var key = Text(input["id"]);
        var pageKey = Text(input["pageKey"]);
        if (key.Length is 0 or > 120 || pageKey.Length is 0 or > 80) throw new ArgumentException("Invalid section.");
        var page = db.Pages.Local.FirstOrDefault(x => x.Slug == pageKey)
            ?? await db.Pages.SingleOrDefaultAsync(x => x.Slug == pageKey);
        if (page is null) { page = new SitePage { Slug = pageKey, Title = pageKey }; db.Pages.Add(page); }
        var row = db.ContentSections.Local.FirstOrDefault(x => x.Key == key)
            ?? await db.ContentSections.SingleOrDefaultAsync(x => x.Key == key);
        if (row is null) { row = new ContentSection { Key = key }; db.ContentSections.Add(row); }
        row.Page = page; row.Type = Text(input["layout"], "split-showcase");
        row.Heading = Text(Child(input, "headline")["ar"]);
        row.Body = Text(Child(input, "body")["ar"]);
        row.MediaUrl = Text(input["image"]);
        row.LinkUrl = Text(Child(input, "primaryCta")["targetRoute"]);
        row.IsVisible = Flag(input["visible"]); row.SortOrder = Number(input["sortOrder"]);
        var details = (JsonObject)input.DeepClone();
        foreach (var field in new[] { "id", "pageKey", "layout", "sortOrder", "visible", "image" }) details.Remove(field);
        Child(details, "headline").Remove("ar"); Child(details, "body").Remove("ar");
        Child(details, "primaryCta").Remove("targetRoute");
        await SetOverride("section", key, details);
    }

    private async Task DeleteSection(string key)
    {
        var row = await db.ContentSections.SingleOrDefaultAsync(x => x.Key == key);
        if (row is not null) db.ContentSections.Remove(row);
        await RemoveOverride("section", key);
    }

    private async Task SaveMedia(JsonObject input)
    {
        var key = Text(input["id"]);
        if (key.Length is 0 or > 120) throw new ArgumentException("Invalid media.");
        var row = db.MediaAssets.Local.FirstOrDefault(x => x.Key == key)
            ?? await db.MediaAssets.SingleOrDefaultAsync(x => x.Key == key);
        if (row is null) { row = new MediaAsset { Key = key }; db.MediaAssets.Add(row); }
        row.Title = Text(input["title"]); row.Url = Text(input["url"]); row.Category = Text(input["category"], "uploaded");
        row.FileName = Path.GetFileName(row.Url.Split('?')[0]);
        if (row.FileName.Length > 180) row.FileName = row.FileName[..180];
        row.ContentType = Path.GetExtension(row.FileName).ToLowerInvariant() switch
        {
            ".jpg" or ".jpeg" => "image/jpeg", ".png" => "image/png", ".webp" => "image/webp",
            ".gif" => "image/gif", ".mp4" => "video/mp4", ".webm" => "video/webm",
            ".ogg" or ".ogv" => "video/ogg", _ => row.ContentType
        };
        if (DateTime.TryParse(Text(input["createdAtIso"]), out var created)) row.CreatedAt = created.ToUniversalTime();
    }

    public async Task ApplyAsync(JsonObject changes)
    {
        await db.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
        await using var transaction = await db.Database.BeginTransactionAsync();
        static IEnumerable<string> Deleted(JsonNode? node) =>
            (node as JsonArray ?? new()).Select(x => Text(x)).Where(x => x.Length > 0);
        static IEnumerable<JsonObject> Upserts(JsonNode? node) => (node as JsonArray ?? new()).OfType<JsonObject>();
        foreach (var key in Deleted(changes["deleteProducts"])) await DeleteProduct(key);
        foreach (var key in Deleted(changes["deleteSections"])) await DeleteSection(key);
        foreach (var key in Deleted(changes["deleteCategories"])) await RemoveOverride("category", key);
        foreach (var key in Deleted(changes["deleteMedia"]))
        {
            var row = await db.MediaAssets.SingleOrDefaultAsync(x => x.Key == key);
            if (row is not null) db.MediaAssets.Remove(row);
        }
        foreach (var item in Upserts(changes["products"])) await SaveProduct(item);
        foreach (var item in Upserts(changes["sections"])) await SaveSection(item);
        foreach (var item in Upserts(changes["categories"])) await SetOverride("category", Text(item["id"]), item.DeepClone());
        foreach (var item in Upserts(changes["media"])) await SaveMedia(item);
        if (changes["theme"] is JsonObject theme) await SetOverride("config", "theme", theme.DeepClone());
        if (changes["siteTexts"] is JsonObject texts)
        {
            var config = (JsonObject)texts.DeepClone();
            var copy = config["copyOverrides"] as JsonObject;
            config.Remove("copyOverrides");
            await SetOverride("config", "siteTexts", config);
            if (copy is not null)
            {
                var paths = copy.Select(x => x.Key).ToHashSet();
                var old = await db.ContentOverrides.Where(x => x.Page == "" && x.Kind == "copy").ToListAsync();
                db.ContentOverrides.RemoveRange(old.Where(x => !paths.Contains(x.Path)));
                foreach (var entry in copy)
                    if (entry.Value is JsonObject value) await SetOverride("copy", entry.Key, value.DeepClone());
            }
        }
        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        });
    }

    // Copies the media files bundled with the live snapshot into the media root
    // so /uploads/... URLs saved in the snapshot resolve on this server.
    private async Task RestoreSnapshotMediaAsync(string snapshotDir)
    {
        if (config is null || env is null) return;
        var sourceDir = Path.Combine(snapshotDir, "media");
        if (!Directory.Exists(sourceDir)) return;
        try
        {
            var mediaRoot = ContentMediaPaths.Root(config, env);
            Directory.CreateDirectory(mediaRoot);
            var rootWithSeparator = mediaRoot.TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
            var copied = 0;
            foreach (var file in Directory.EnumerateFiles(sourceDir))
            {
                var name = Path.GetFileName(file);
                if (name.EndsWith(".part", StringComparison.OrdinalIgnoreCase)) continue;
                var target = Path.GetFullPath(Path.Combine(mediaRoot, name));
                if (!target.StartsWith(rootWithSeparator, StringComparison.Ordinal)) continue;
                if (File.Exists(target)) continue;
                File.Copy(file, target);
                copied += 1;
            }
            if (copied > 0) logger?.LogInformation("Restored {Count} media files from the live snapshot into {MediaRoot}.", copied, mediaRoot);
            await Task.CompletedTask;
        }
        catch (Exception e)
        {
            logger?.LogWarning(e, "Could not restore media files from the live snapshot.");
        }
    }

    public async Task InitializeAsync()
    {
        if (await db.ContentOverrides.AnyAsync(x => x.Kind == "config" && x.Path == "contentSchemaVersion")) return;
        var snapshotDir = env is null ? null : Path.Combine(env.ContentRootPath, "Seed", "live-snapshot");
        var snapshotCms = snapshotDir is null ? null : Path.Combine(snapshotDir, "cms.json");
        JsonObject initial;
        if (snapshotDir is not null && snapshotCms is not null && File.Exists(snapshotCms))
        {
            await using var snapshotStream = File.OpenRead(snapshotCms);
            initial = await JsonNode.ParseAsync(snapshotStream) as JsonObject
                ?? throw new InvalidOperationException("Invalid live snapshot content.");
            await RestoreSnapshotMediaAsync(snapshotDir);
            logger?.LogInformation("Seeding the fresh database from the live snapshot at {SnapshotDir}.", snapshotDir);
        }
        else
        {
            using var stream = typeof(ContentStore).Assembly.GetManifestResourceStream("iQibla.Api.Seed.cms-initial.json")
                ?? throw new InvalidOperationException("Initial content resource is missing.");
            initial = await JsonNode.ParseAsync(stream) as JsonObject ?? throw new InvalidOperationException("Invalid initial content.");
        }
        JsonObject seed;
        if (await db.CmsProducts.AnyAsync() || await db.CmsSections.AnyAsync() || await db.CmsCategories.AnyAsync())
        {
            var setting = await db.CmsSiteSettings.AsNoTracking().SingleOrDefaultAsync(x => x.Id == 1);
            static JsonArray Rows(IEnumerable<string> json) => new(json.Select(x => JsonNode.Parse(x)).ToArray());
            seed = new JsonObject
            {
                ["theme"] = Object(setting?.ThemeJson ?? "{}"),
                ["siteTexts"] = Object(setting?.SiteTextsJson ?? "{}"),
                ["products"] = Rows(await db.CmsProducts.Select(x => x.PayloadJson).ToListAsync()),
                ["sections"] = Rows(await db.CmsSections.Select(x => x.PayloadJson).ToListAsync()),
                ["categories"] = Rows(await db.CmsCategories.Select(x => x.PayloadJson).ToListAsync()),
                ["media"] = new JsonArray((await db.CmsMediaAssets.AsNoTracking().ToListAsync()).Select(x =>
                    (JsonNode?)new JsonObject { ["id"] = x.Id, ["title"] = x.Title, ["url"] = x.Url, ["category"] = x.Category, ["createdAtIso"] = x.CreatedAtUtc.ToString("O") }).ToArray())
            };
            var stories = (initial["products"] as JsonArray ?? new()).OfType<JsonObject>()
                .ToDictionary(x => Text(x["slug"]));
            foreach (var product in (seed["products"] as JsonArray ?? new()).OfType<JsonObject>())
            {
                if (!stories.TryGetValue(Text(product["slug"]), out var original)) continue;
                foreach (var field in new[] { "experienceChapters", "experienceClosingTitle", "experienceClosingBody" })
                    if (product[field] is null && original[field] is JsonNode value) product[field] = value.DeepClone();
            }
        }
        else
        {
            seed = initial;
        }
        await ApplyAsync(seed);
        await SetOverride("config", "contentSchemaVersion", JsonValue.Create(1)!);
        await db.SaveChangesAsync();
    }
}
