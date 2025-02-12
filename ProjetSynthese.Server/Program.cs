using Microsoft.AspNetCore.Identity;
using ProjetSynthese.Server.Models;
using Microsoft.AspNetCore.Identity.UI.Services;
using Microsoft.EntityFrameworkCore;
using ProjetSynthese.Server;
using System.Text.Json;
using System.Text.Json.Serialization;
using ProjetSynthese.Server.Services;
using System.Diagnostics;
using ProjetSynthese.Server.Helpers;
using Microsoft.Extensions.Logging;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllersWithViews(
    options =>
    {
        options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute());
    })
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
        options.JsonSerializerOptions.WriteIndented = true; // Optional: for easier reading of JSON in responses
    });

builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-XSRF-TOKEN";
});

builder.Services.AddAutoMapper(typeof(MappingProfile).Assembly); // Ajouter le mapper pour les DTO

builder.Services.AddDbContext<MyDbContext>(
    options => options.UseSqlServer(builder.Configuration["ConnectionStrings:DefaultConnection"]));

builder.Services.AddAuthorization();

builder.Services.AddIdentityApiEndpoints<IdentityUser>(options =>
{
    options.SignIn.RequireConfirmedAccount = true; // Confirmation du compte requise
    options.User.RequireUniqueEmail = true; // Nécessite des adresses e-mail uniques
})
.AddRoles<IdentityRole>() // Ajoute la gestion des rôles
.AddEntityFrameworkStores<MyDbContext>();

// Enregistre les services pour le DI
builder.Services.AddScoped<ILatexService, LatexService>();
builder.Services.AddScoped<IStatusService, StatusService>();
builder.Services.AddScoped<IExerciceInstanceService, ExerciceInstanceService>();
builder.Services.AddScoped<IImageExtractionService, ImageExtractionService>();

// Ajouter CourrielSender en tant que service pour l'envoi d'emails
builder.Services.AddTransient<IEmailSender, CourrielSender>();

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp",
        builder =>
        {
            builder.WithOrigins("https://localhost:4200", "https://127.0.0.1:4200")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
        });
});

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.HttpOnly = true; // non accessible via javascript
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always; // HTTPS seulement
    options.Cookie.SameSite = SameSiteMode.Lax; // cross site accessible
    options.Cookie.Name = "LoginCookie_Exercices_de_Physique";
});

var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

var antiforgery = app.Services.GetRequiredService<IAntiforgery>();

app.UseCors("AllowAngularApp");

app.UseHttpsRedirection();

app.UseAuthentication();

// Le garder ici(doit vraiment être apprès authentification)
app.Use((context, next) =>
{
    // Retourne le chemin en ce moment
    string path = context.Request.Path.Value;

    // Ajoute le token csrf si le path est celui de l'api
    if (path.IndexOf("/api/", StringComparison.OrdinalIgnoreCase) != -1)
    {
        // Crée un token
        var tokens = antiforgery.GetAndStoreTokens(context);
        
        // Ajoute le token à la réponse
        context.Response.Cookies.Append("XSRF-TOKEN", tokens.RequestToken,
          new CookieOptions() { HttpOnly = false });
    }

    return next();
});

app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

// Installation des packages python
InstallPythonPackages(builder.Configuration);

if (app.Environment.IsDevelopment())
{
    InitialiseurBD.Seed(app);
}

app.Run();

void InstallPythonPackages(IConfiguration configuration)
{
    string pythonPath = PythonHelper.GetPythonPath(configuration);
    InstallPythonPackage(pythonPath, "sympy");
    InstallPythonPackage(pythonPath, "antlr4-python3-runtime==4.11");
}

void InstallPythonPackage(string pythonPath, string packageName)
{
    var startInfo = new ProcessStartInfo
    {
        FileName = pythonPath,
        Arguments = $"-m pip install {packageName}",
        RedirectStandardOutput = true,
        RedirectStandardError = true,
        UseShellExecute = false,
        CreateNoWindow = true
    };

    using (var process = new Process { StartInfo = startInfo })
    {
        try
        {
            process.Start();
            string output = process.StandardOutput.ReadToEnd();
            string error = process.StandardError.ReadToEnd();
            process.WaitForExit();

            // Log les erreurs
            if (process.ExitCode != 0)
            {
                Console.WriteLine($"Erreur durant l'installation du package '{packageName}': {error}");
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Une erreur est survenu durant l'installation du package python '{packageName}': {ex.Message}");
        }
    }
}