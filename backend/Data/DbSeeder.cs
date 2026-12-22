using System.Text.Json;
using iQibla.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db, IConfiguration config, ILogger logger)
    {
        await db.Database.MigrateAsync();

        // Seed bootstrap admin user from environment/config (never hardcoded secrets)
        var adminEmail = config["AdminBootstrap:Email"]?.Trim().ToLowerInvariant();
        var adminPassword = config["AdminBootstrap:Password"];
        var adminName = config["AdminBootstrap:DisplayName"] ?? "iQibla Admin";

        if (!string.IsNullOrWhiteSpace(adminEmail) && !string.IsNullOrWhiteSpace(adminPassword))
        {
            var exists = await db.AdminUsers.AnyAsync(u => u.Email == adminEmail);
            if (!exists)
            {
                db.AdminUsers.Add(new AdminUser
                {
                    Email = adminEmail,
                    DisplayName = adminName,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword),
                    Role = "Admin"
                });
                await db.SaveChangesAsync();
                logger.LogInformation("Bootstrap admin account created for {Email}.", adminEmail);
            }
        }
        else if (!await db.AdminUsers.AnyAsync())
        {
            logger.LogWarning(
                "No AdminUsers exist yet. Set AdminBootstrap__Email and AdminBootstrap__Password environment variables before starting the API."
            );
        }

        // Seed initial default theme & site texts row if missing
        if (!await db.CmsSiteSettings.AnyAsync(s => s.Id == 1))
        {
            var defaultTheme = JsonSerializer.Serialize(new
            {
                obsidian = "#0C141C",
                obsidianDeep = "#05090D",
                obsidianSoft = "#141F2B",
                gold = "#C89E46",
                goldHover = "#B88F38",
                goldInk = "#8C6A24",
                goldLight = "#DFBD74",
                alabaster = "#FAF9F6",
                canvas = "#FFFFFF",
                sand = "#F2EDE3",
                sandDeep = "#E6DFD0",
                inkMuted = "#565F67",
                inkSubtle = "#6E767E"
            });

            var defaultSiteTexts = JsonSerializer.Serialize(new
            {
                brandName = "iQIBLA",
                brandTagline = new { ar = "تكنولوجيا للإيمان", en = "Technology for Faith" },
                brandSubTagline = new { ar = "99 ماسة تضيء الإيمان", en = "99 Diamonds Shine Faith" },
                announcementBar = new
                {
                    enabled = false,
                    text = new
                    {
                        ar = "الدفع عند الاستلام في جميع محافظات مصر · ضمان رسمي على الجهاز",
                        en = "Cash on Delivery across Egypt · Official hardware warranty"
                    },
                    bgColor = "#0C141C",
                    textColor = "#DFBD74"
                },
                contact = new
                {
                    email = "hello@iqibla.eg",
                    phone = "+20 100 000 0000",
                    whatsapp = "201000000000",
                    instagram = "https://instagram.com/iqibla",
                    tiktok = "https://tiktok.com/@iqibla",
                    facebook = "https://facebook.com/iqibla"
                },
                footer = new
                {
                    newsletterTitle = new { ar = "النشرة البريدية", en = "Newsletter" },
                    newsletterSubtitle = new
                    {
                        ar = "كن أول من يعرف عن أحدث المنتجات والعروض الخاصة.",
                        en = "Be the first to know about new releases and updates."
                    },
                    copyright = new { ar = "© iQibla Egypt 2026", en = "© iQibla Egypt 2026" }
                }
            });

            db.CmsSiteSettings.Add(new CmsSiteSetting
            {
                Id = 1,
                Version = 1,
                ThemeJson = defaultTheme,
                SiteTextsJson = defaultSiteTexts
            });
            await db.SaveChangesAsync();
        }
    }
}
