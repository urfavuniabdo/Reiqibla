using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace iQibla.Api.Models;

// Catalog families own their price. Variants describe the available finishes.
public sealed class ProductFamily
{
    public int Id { get; set; }
    [MaxLength(120)] public string Key { get; set; } = "";
    [MaxLength(120)] public string Slug { get; set; } = "";
    [MaxLength(160)] public string Name { get; set; } = "";
    [MaxLength(160)] public string NameAr { get; set; } = "";
    [MaxLength(24)] public string Category { get; set; } = "";
    [Column(TypeName = "decimal(12,2)")] public decimal Price { get; set; }
    [MaxLength(3)] public string Currency { get; set; } = "EGP";
    public string Description { get; set; } = "";
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public List<ProductVariant> Variants { get; set; } = [];
}

public sealed class ProductVariant
{
    public int Id { get; set; }
    [MaxLength(120)] public string Key { get; set; } = "";
    public int FamilyId { get; set; }
    public ProductFamily Family { get; set; } = null!;
    [MaxLength(120)] public string Slug { get; set; } = "";
    [MaxLength(80)] public string Color { get; set; } = "";
    [MaxLength(80)] public string ColorAr { get; set; } = "";
    [MaxLength(9)] public string Swatch { get; set; } = "#777777";
    [MaxLength(500)] public string ImageUrl { get; set; } = "";
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
}

public sealed class SitePage
{
    public int Id { get; set; }
    [MaxLength(80)] public string Slug { get; set; } = "";
    [MaxLength(160)] public string Title { get; set; } = "";
    public int SortOrder { get; set; }
    public List<ContentSection> Sections { get; set; } = [];
}

public sealed class ContentSection
{
    public int Id { get; set; }
    [MaxLength(120)] public string Key { get; set; } = "";
    public int PageId { get; set; }
    public SitePage Page { get; set; } = null!;
    [MaxLength(40)] public string Type { get; set; } = "text";
    [MaxLength(160)] public string Heading { get; set; } = "";
    public string Body { get; set; } = "";
    [MaxLength(500)] public string MediaUrl { get; set; } = "";
    [MaxLength(500)] public string LinkUrl { get; set; } = "";
    public bool IsVisible { get; set; } = true;
    public int SortOrder { get; set; }
}

public sealed class ContentOverride
{
    public int Id { get; set; }
    [MaxLength(80)] public string Page { get; set; } = "";
    [MaxLength(32)] public string Kind { get; set; } = "";
    [MaxLength(400)] public string Path { get; set; } = "";
    [MaxLength(80)] public string Prop { get; set; } = "";
    public string Value { get; set; } = "{}";
}

public sealed class MediaAsset
{
    public int Id { get; set; }
    [MaxLength(120)] public string Key { get; set; } = "";
    [MaxLength(180)] public string FileName { get; set; } = "";
    [MaxLength(200)] public string Title { get; set; } = "";
    [MaxLength(500)] public string Url { get; set; } = "";
    [MaxLength(80)] public string ContentType { get; set; } = "";
    [MaxLength(40)] public string Category { get; set; } = "uploaded";
    public long Size { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
