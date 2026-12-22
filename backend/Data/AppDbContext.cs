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
    }
}
