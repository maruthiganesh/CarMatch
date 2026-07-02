using CarRecommendations.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace CarRecommendations.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Car> Cars => Set<Car>();
    public DbSet<CarSpec> CarSpecs => Set<CarSpec>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Car>(entity =>
        {
            entity.HasKey(c => c.Id);
            entity.HasIndex(c => c.BodyType);
            entity.HasIndex(c => c.FuelType);
            entity.HasIndex(c => c.Price);
            entity.HasOne(c => c.Spec)
                .WithOne(s => s.Car)
                .HasForeignKey<CarSpec>(s => s.CarId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<CarSpec>(entity =>
        {
            entity.HasKey(s => s.Id);
        });
    }
}
