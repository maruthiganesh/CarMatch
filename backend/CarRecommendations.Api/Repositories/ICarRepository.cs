using CarRecommendations.Api.Models.Dtos;
using CarRecommendations.Api.Models.Entities;

namespace CarRecommendations.Api.Repositories;

public interface ICarRepository
{
    Task<List<Car>> GetAllForScoringAsync();
    Task<Car?> GetByIdAsync(int id);
    Task<List<Car>> GetFilteredAsync(CarFilterDto filter);
    Task<List<Car>> GetByIdsAsync(IEnumerable<int> ids);
}
