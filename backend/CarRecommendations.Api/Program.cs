using CarRecommendations.Api.Data;
using CarRecommendations.Api.Repositories;
using CarRecommendations.Api.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<ICarRepository, CarRepository>();
builder.Services.AddScoped<ICarService, CarService>();
builder.Services.AddScoped<IRecommendationService, RecommendationService>();

builder.Services.AddCors(options =>
{
    var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
        ?? ["http://localhost:4200"];

    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    EnsureSqliteDirectory(app.Configuration.GetConnectionString("DefaultConnection"));
    db.Database.EnsureCreated();
    SeedData.Seed(db);
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("Frontend");
app.UseAuthorization();
app.MapControllers();

app.Run();

static void EnsureSqliteDirectory(string? connectionString)
{
    if (string.IsNullOrWhiteSpace(connectionString)) return;

    var dbPath = ExtractSqlitePath(connectionString);
    if (string.IsNullOrEmpty(dbPath)) return;

    var directory = Path.GetDirectoryName(dbPath);
    if (!string.IsNullOrEmpty(directory))
        Directory.CreateDirectory(directory);
}

static string? ExtractSqlitePath(string connectionString)
{
    foreach (var prefix in new[] { "Data Source=", "DataSource=", "Filename=" })
    {
        if (connectionString.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
            return connectionString[prefix.Length..].Trim().Trim('"');
    }

    return null;
}
