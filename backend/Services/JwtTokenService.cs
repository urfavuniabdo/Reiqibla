using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using iQibla.Api.Models;
using Microsoft.IdentityModel.Tokens;

namespace iQibla.Api.Services;

public class JwtTokenService(IConfiguration config)
{
    public AuthSessionResponse IssueToken(AdminUser user)
    {
        var secret = config["Jwt:SecretKey"];
        if (string.IsNullOrWhiteSpace(secret) || secret.Length < 32)
        {
            throw new InvalidOperationException("Jwt:SecretKey must be configured with at least 32 characters.");
        }

        var issuer = config["Jwt:Issuer"] ?? "iQibla.Api";
        var audience = config["Jwt:Audience"] ?? "iQibla.Storefront";
        var hours = config.GetValue("Jwt:ExpirationHours", 24);

        var expires = DateTimeOffset.UtcNow.AddHours(hours);
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(ClaimTypes.Name, user.DisplayName),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: expires.UtcDateTime,
            signingCredentials: credentials
        );

        return new AuthSessionResponse(
            Token: new JwtSecurityTokenHandler().WriteToken(token),
            Email: user.Email,
            DisplayName: user.DisplayName,
            Role: user.Role,
            ExpiresAtIso: expires
        );
    }
}
