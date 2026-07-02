using CarRecommendations.Api.Models.Dtos;

namespace CarRecommendations.Api.Services;

public interface IRecommendationService
{
    Task<RecommendationResultDto> GetRecommendationsAsync(BuyerPreferencesDto preferences);
}
