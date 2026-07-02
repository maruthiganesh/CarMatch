using CarRecommendations.Api.Models.Dtos;
using CarRecommendations.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace CarRecommendations.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RecommendationsController : ControllerBase
{
    private readonly IRecommendationService _recommendationService;

    public RecommendationsController(IRecommendationService recommendationService)
    {
        _recommendationService = recommendationService;
    }

    [HttpPost]
    public async Task<ActionResult<RecommendationResultDto>> GetRecommendations([FromBody] BuyerPreferencesDto preferences)
    {
        if (preferences.MaxBudget <= 0)
            return BadRequest("MaxBudget is required.");

        var result = await _recommendationService.GetRecommendationsAsync(preferences);
        return Ok(result);
    }
}
