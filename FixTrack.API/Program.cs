
using FixTrack.API.Data;
using FixTrack.API.Models;
using FixTrack.API.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Security.Claims;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// 1. Configuration SQL Server
builder.Services.AddDbContext<FixTrackDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString(
            "FixTrackConnection")));

// 2. Configuration JWT
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException(
        "La clé JWT est manquante.");

var jwtIssuer = builder.Configuration["Jwt:Issuer"]
    ?? throw new InvalidOperationException(
        "L'émetteur JWT est manquant.");

var jwtAudience = builder.Configuration["Jwt:Audience"]
    ?? throw new InvalidOperationException(
        "L'audience JWT est manquante.");

var keyBytes = Convert.FromBase64String(jwtKey);

if (keyBytes.Length < 32)
{
    throw new InvalidOperationException(
        "La clé JWT doit contenir au moins 32 octets.");
}

// 3. Authentification JWT Bearer
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;

        options.TokenValidationParameters =
            new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = jwtIssuer,

                ValidateAudience = true,
                ValidAudience = jwtAudience,

                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero,

                ValidateIssuerSigningKey = true,
                IssuerSigningKey =
                    new SymmetricSecurityKey(keyBytes),

                RoleClaimType = "role",
                NameClaimType = "sub"
            };

        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = async context =>
            {
                // Lire l'identifiant de l'utilisateur.
                var idTexte = context.Principal?
                    .FindFirstValue("sub");

                if (!int.TryParse(
                    idTexte,
                    out var idUtilisateur))
                {
                    context.Fail(
                        "Identifiant utilisateur invalide.");
                    return;
                }

                // Lire la version de session du JWT.
                var versionTexte = context.Principal?
                    .FindFirstValue("version_session");

                if (!int.TryParse(
                    versionTexte,
                    out var versionJeton))
                {
                    context.Fail(
                        "Version de session manquante ou invalide.");
                    return;
                }

                // Obtenir le contexte SQL Server.
                var dbContext = context.HttpContext
                    .RequestServices
                    .GetRequiredService<FixTrackDbContext>();

                // Lire la version actuelle en base de données.
                var utilisateur = await dbContext.Utilisateurs
                    .AsNoTracking()
                    .Where(u => u.IdUtilisateur == idUtilisateur)
                    .Select(u => new
                    {
                        u.VersionSession
                    })
                    .FirstOrDefaultAsync(
                        context.HttpContext.RequestAborted);

                if (utilisateur == null)
                {
                    context.Fail(
                        "Utilisateur introuvable.");
                    return;
                }

                // Refuser toute version différente.
                if (versionJeton != utilisateur.VersionSession)
                {
                    context.Fail(
                        "Session invalidée après modification " +
                        "des identifiants.");
                }
            }
        };
    });

// 4. Autorisations
builder.Services.AddAuthorization();

// 5. Limitation des requêtes
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode =
        StatusCodes.Status429TooManyRequests;

    options.AddPolicy("MotDePasseOublie", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey:
                context.Connection.RemoteIpAddress?
                    .ToString() ?? "inconnue",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(15),
                QueueLimit = 0,
                AutoReplenishment = true
            }));
});

// 6. Services
builder.Services.AddScoped<
    IPasswordHasher<Utilisateur>,
    PasswordHasher<Utilisateur>>();

builder.Services.AddScoped<
    InitialisationAdministrateurService>();

builder.Services.AddScoped<
    JetonReinitialisationService>();

builder.Services.AddScoped<EmailService>();

// 7. Contrôleurs et Swagger
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition(
        "Bearer",
        new OpenApiSecurityScheme
        {
            Name = "Authorization",
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            In = ParameterLocation.Header,
            Description = "Entrez votre jeton JWT."
        });

    options.AddSecurityRequirement(
        new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference
                    {
                        Type = ReferenceType.SecurityScheme,
                        Id = "Bearer"
                    }
                },
                Array.Empty<string>()
            }
        });
});

// 8. CORS React
builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "FixTrackFrontend",
        policy =>
        {
            policy.WithOrigins("http://localhost:5173")
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
});

// ==========================================
// SERVICE DU JOURNAL D'AUDIT
// ==========================================
builder.Services.AddScoped<JournalAuditService>();

var app = builder.Build();

// 9. Swagger en développement
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// 10. Pipeline HTTP
app.UseHttpsRedirection();

app.UseRouting();

app.UseCors("FixTrackFrontend");

app.UseRateLimiter();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
