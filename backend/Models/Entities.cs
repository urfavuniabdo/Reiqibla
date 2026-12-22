using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace iQibla.Api.Models;

[Table("AdminUsers")]
public class AdminUser
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required, MaxLength(128)]
    public string DisplayName { get; set; } = string.Empty;

    [Required, MaxLength(256)]
    public string PasswordHash { get; set; } = string.Empty;

    [Required, MaxLength(32)]
    public string Role { get; set; } = "Admin";

    public DateTimeOffset CreatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? LastLoginAtUtc { get; set; }
}

/// <summary>
/// Stores the single active storefront configuration snapshot (Theme JSON + SiteTexts JSON)
/// for fast single-roundtrip rendering on GET /api/cms.
/// </summary>
[Table("CmsSiteSettings")]
public class CmsSiteSetting
{
    [Key]
    public int Id { get; set; } = 1;

    public int Version { get; set; } = 1;

    [Required]
    public string ThemeJson { get; set; } = "{}";

    [Required]
    public string SiteTextsJson { get; set; } = "{}";

    public DateTimeOffset UpdatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}

[Table("CmsCategories")]
public class CmsCategoryEntity
{
    [Key, MaxLength(100)]
    public string Id { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Slug { get; set; } = string.Empty;

    public int SortOrder { get; set; }
    public bool Visible { get; set; } = true;

    [Required]
    public string PayloadJson { get; set; } = "{}";

    public DateTimeOffset UpdatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}

[Table("CmsProducts")]
public class CmsProductEntity
{
    [Key, MaxLength(120)]
    public string Id { get; set; } = string.Empty;

    [Required, MaxLength(120)]
    public string Slug { get; set; } = string.Empty;

    [Required, MaxLength(40)]
    public string Category { get; set; } = "qwatch";

    public bool Featured { get; set; }
    public bool Visible { get; set; } = true;
    public int SortOrder { get; set; }

    [Required]
    public string PayloadJson { get; set; } = "{}";

    public DateTimeOffset UpdatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}

[Table("CmsSections")]
public class CmsSectionEntity
{
    [Key, MaxLength(120)]
    public string Id { get; set; } = string.Empty;

    [Required, MaxLength(60)]
    public string PageKey { get; set; } = "home";

    [Required, MaxLength(60)]
    public string Layout { get; set; } = "split-showcase";

    public int SortOrder { get; set; }
    public bool Visible { get; set; } = true;

    [Required]
    public string PayloadJson { get; set; } = "{}";

    public DateTimeOffset UpdatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}

[Table("CmsMediaAssets")]
public class CmsMediaAsset
{
    [Key, MaxLength(120)]
    public string Id { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string Url { get; set; } = string.Empty;

    [Required, MaxLength(40)]
    public string Category { get; set; } = "uploaded";

    [MaxLength(100)]
    public string? ContentType { get; set; }

    public long FileSizeBytes { get; set; }

    public DateTimeOffset CreatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}

[Table("Orders")]
public class OrderEntity
{
    [Key, MaxLength(40)]
    public string OrderNumber { get; set; } = string.Empty;

    [Required, MaxLength(160)]
    public string CustomerName { get; set; } = string.Empty;

    [Required, MaxLength(30)]
    public string Phone { get; set; } = string.Empty;

    [Required, MaxLength(60)]
    public string GovernorateId { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Notes { get; set; }

    [Required, MaxLength(40)]
    public string Status { get; set; } = "confirmed";

    [Column(TypeName = "decimal(18,2)")]
    public decimal SubtotalEgp { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal ShippingEgp { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalEgp { get; set; }

    [Required]
    public string PayloadJson { get; set; } = "{}";

    public DateTimeOffset CreatedAtUtc { get; set; } = DateTimeOffset.UtcNow;
}
