using iQibla.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<AdminUser> AdminUsers => Set<AdminUser>();
    public DbSet<CmsSiteSetting> CmsSiteSettings => Set<CmsSiteSetting>();
    public DbSet<CmsCategoryEntity> CmsCategories => Set<CmsCategoryEntity>();
    public DbSet<CmsProductEntity> CmsProducts => Set<CmsProductEntity>();
    public DbSet<CmsSectionEntity> CmsSections => Set<CmsSectionEntity>();
    public DbSet<CmsMediaAsset> CmsMediaAssets => Set<CmsMediaAsset>();
    public DbSet<OrderEntity> Orders => Set<OrderEntity>();
    public DbSet<ProductFamily> ProductFamilies => Set<ProductFamily>();
    public DbSet<ProductVariant> ProductVariants => Set<ProductVariant>();
    public DbSet<SitePage> Pages => Set<SitePage>();
    public DbSet<ContentSection> ContentSections => Set<ContentSection>();
    public DbSet<ContentOverride> ContentOverrides => Set<ContentOverride>();
    public DbSet<MediaAsset> MediaAssets => Set<MediaAsset>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<AdminUser>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<CmsCategoryEntity>()
            .HasIndex(c => c.Slug)
            .IsUnique();

        modelBuilder.Entity<CmsProductEntity>()
            .HasIndex(p => p.Slug)
            .IsUnique();

        modelBuilder.Entity<CmsSectionEntity>()
            .HasIndex(s => new { s.PageKey, s.SortOrder });

        modelBuilder.Entity<OrderEntity>()
            .HasIndex(o => o.CreatedAtUtc);

        modelBuilder.Entity<ProductFamily>().HasIndex(x => x.Slug).IsUnique();
        modelBuilder.Entity<ProductFamily>().HasIndex(x => x.Key).IsUnique();
        modelBuilder.Entity<ProductVariant>().HasIndex(x => x.Slug).IsUnique();
        modelBuilder.Entity<ProductVariant>().HasIndex(x => new { x.FamilyId, x.Key }).IsUnique();
        modelBuilder.Entity<ProductFamily>().HasMany(x => x.Variants).WithOne(x => x.Family)
            .HasForeignKey(x => x.FamilyId).OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<SitePage>().HasIndex(x => x.Slug).IsUnique();
        modelBuilder.Entity<SitePage>().HasMany(x => x.Sections).WithOne(x => x.Page)
            .HasForeignKey(x => x.PageId).OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<ContentSection>().HasIndex(x => x.Key).IsUnique();
        modelBuilder.Entity<ContentOverride>().HasIndex(x => new { x.Page, x.Kind, x.Path, x.Prop }).IsUnique();
        modelBuilder.Entity<MediaAsset>().HasIndex(x => x.Key).IsUnique();
    }
}
