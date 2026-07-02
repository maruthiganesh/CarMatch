using CarRecommendations.Api.Data;
using CarRecommendations.Api.Models.Dtos;
using CarRecommendations.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace CarRecommendations.Api.Repositories;

public class CarRepository : ICarRepository
{
    private readonly AppDbContext _context;

    public CarRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<Car>> GetAllForScoringAsync()
    {
        return await _context.Cars
            .Include(c => c.Spec)
            .Where(c => c.IsActive)
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Car?> GetByIdAsync(int id)
    {
        return await _context.Cars
            .Include(c => c.Spec)
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id && c.IsActive);
    }

    public async Task<List<Car>> GetFilteredAsync(CarFilterDto filter)
    {
        var query = _context.Cars
            .Include(c => c.Spec)
            .Where(c => c.IsActive)
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(filter.BodyType))
            query = query.Where(c => c.BodyType == filter.BodyType);

        if (!string.IsNullOrWhiteSpace(filter.FuelType))
            query = query.Where(c => c.FuelType == filter.FuelType);

        if (filter.MaxPrice.HasValue)
            query = query.Where(c => c.Price <= filter.MaxPrice.Value);

        query = filter.SortBy?.ToLower() switch
        {
            "price" => query.OrderBy(c => c.Price),
            "price_desc" => query.OrderByDescending(c => c.Price),
            "safety" => query.OrderByDescending(c => c.SafetyRating),
            "mileage" => query.OrderByDescending(c => c.Mileage),
            "year" => query.OrderByDescending(c => c.Year),
            _ => query.OrderBy(c => c.Make).ThenBy(c => c.Model)
        };

        return await query.ToListAsync();
    }

    public async Task<List<Car>> GetByIdsAsync(IEnumerable<int> ids)
    {
        var idList = ids.ToList();
        return await _context.Cars
            .Include(c => c.Spec)
            .Where(c => idList.Contains(c.Id) && c.IsActive)
            .AsNoTracking()
            .ToListAsync();
    }
}
