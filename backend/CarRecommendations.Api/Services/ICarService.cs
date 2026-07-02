using CarRecommendations.Api.Models.Dtos;

namespace CarRecommendations.Api.Services;

public interface ICarService
{
    Task<List<CarDto>> GetAllAsync(CarFilterDto filter);
    Task<CarDto?> GetByIdAsync(int id);
    Task<CompareResultDto?> CompareAsync(int[] ids);
}
