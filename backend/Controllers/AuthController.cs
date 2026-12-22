using iQibla.Api.Data;
using iQibla.Api.Models;
using iQibla.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace iQibla.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AppDbContext db, JwtTokenService jwtService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<AuthSessionResponse>> Login([FromBody] LoginRequest request)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var user = await db.AdminUsers.FirstOrDefaultAsync(u => u.Email == normalizedEmail);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized(new { message = "Invalid email or password." });
        }

        user.LastLoginAtUtc = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync();

        var session = jwtService.IssueToken(user);
        return Ok(session);
    }
}
