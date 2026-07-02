using CarRecommendations.Api.Models.Dtos;
using CarRecommendations.Api.Models.Entities;
using CarRecommendations.Api.Repositories;

namespace CarRecommendations.Api.Services;

public class RecommendationService : IRecommendationService
{
    private readonly ICarRepository _repository;

    public RecommendationService(ICarRepository repository)
    {
        _repository = repository;
    }

    public async Task<RecommendationResultDto> GetRecommendationsAsync(BuyerPreferencesDto preferences)
    {
        var allCars = await _repository.GetAllForScoringAsync();
        var (filtered, relaxed) = FilterCars(allCars, preferences, relaxed: false);

        if (filtered.Count == 0)
        {
            (filtered, relaxed) = FilterCars(allCars, preferences, relaxed: true);
        }

        if (filtered.Count == 0)
        {
            return new RecommendationResultDto
            {
                Recommendations = [],
                RelaxedFilters = true,
                Message = "No cars match your criteria. Try adjusting your budget or preferences."
            };
        }

        var maxMileage = allCars.Max(c => c.Mileage);
        var maxHp = allCars.Max(c => c.Spec?.Horsepower ?? 0);
        var maxSpace = allCars.Max(c => c.SeatingCapacity + (c.Spec?.BootSpace ?? 0));

        var weights = NormalizeWeights(preferences.Priorities, preferences.PrimaryUse);

        var scored = filtered.Select(car =>
        {
            var subScores = ComputeSubScores(car, preferences, maxMileage, maxHp, maxSpace);
            var total = subScores.Budget * weights.Budget
                      + subScores.FuelEfficiency * weights.FuelEfficiency
                      + subScores.Safety * weights.Safety
                      + subScores.Performance * weights.Performance
                      + subScores.Space * weights.Space;

            var reasons = BuildReasons(car, preferences, subScores);

            return new CarRecommendationDto
            {
                Car = CarMapper.ToDto(car),
                MatchPercent = (int)Math.Round(total * 100),
                MatchReasons = reasons,
                SubScores = subScores
            };
        })
        .OrderByDescending(r => r.MatchPercent)
        .Take(8)
        .ToList();

        return new RecommendationResultDto
        {
            Recommendations = scored,
            RelaxedFilters = relaxed,
            Message = relaxed ? "We relaxed some filters to find matches for you." : null
        };
    }

    private static (List<Car> cars, bool relaxed) FilterCars(List<Car> allCars, BuyerPreferencesDto prefs, bool relaxed)
    {
        var maxBudget = relaxed ? prefs.MaxBudget * 1.1m : prefs.MaxBudget;
        var minBudget = prefs.MinBudget ?? 0;
        var minSafety = relaxed ? Math.Max(1, prefs.MinSafetyRating - 1) : prefs.MinSafetyRating;
        var minSeating = relaxed ? Math.Max(2, prefs.MinSeating - 1) : prefs.MinSeating;

        var filtered = allCars.Where(c =>
            c.Price <= maxBudget &&
            c.Price >= minBudget &&
            c.SeatingCapacity >= minSeating &&
            c.SafetyRating >= minSafety &&
            (prefs.BodyTypes.Count == 0 || prefs.BodyTypes.Contains(c.BodyType)) &&
            (prefs.FuelTypes.Count == 0 || prefs.FuelTypes.Contains(c.FuelType))
        ).ToList();

        return (filtered, relaxed);
    }

    private static PriorityWeightsDto NormalizeWeights(PriorityWeightsDto priorities, string primaryUse)
    {
        var w = new PriorityWeightsDto
        {
            Budget = priorities.Budget,
            FuelEfficiency = priorities.FuelEfficiency,
            Safety = priorities.Safety,
            Performance = priorities.Performance,
            Space = priorities.Space
        };

        if (primaryUse.Equals("City", StringComparison.OrdinalIgnoreCase))
        {
            w.FuelEfficiency += 2;
            w.Performance -= 1;
        }
        else if (primaryUse.Equals("Highway", StringComparison.OrdinalIgnoreCase))
        {
            w.Performance += 2;
            w.Safety += 1;
        }

        var total = (double)(w.Budget + w.FuelEfficiency + w.Safety + w.Performance + w.Space);
        if (total <= 0) total = 1;

        return new PriorityWeightsDto
        {
            Budget = (int)Math.Round(w.Budget / total * 10),
            FuelEfficiency = (int)Math.Round(w.FuelEfficiency / total * 10),
            Safety = (int)Math.Round(w.Safety / total * 10),
            Performance = (int)Math.Round(w.Performance / total * 10),
            Space = (int)Math.Round(w.Space / total * 10)
        };
    }

    private static SubScoresDto ComputeSubScores(Car car, BuyerPreferencesDto prefs, decimal maxMileage, int maxHp, int maxSpace)
    {
        var budgetScore = car.Price <= prefs.MaxBudget
            ? 1.0 - (double)((prefs.MaxBudget - car.Price) / prefs.MaxBudget) * 0.3
            : 0.0;
        budgetScore = Math.Clamp(budgetScore, 0, 1);

        var mileageScore = maxMileage > 0 ? (double)(car.Mileage / maxMileage) : 0;
        var safetyScore = car.SafetyRating / 5.0;
        var hp = car.Spec?.Horsepower ?? 0;
        var perfScore = maxHp > 0 ? (double)hp / maxHp : 0;
        var spaceVal = car.SeatingCapacity + (car.Spec?.BootSpace ?? 0);
        var spaceScore = maxSpace > 0 ? (double)spaceVal / maxSpace : 0;

        return new SubScoresDto
        {
            Budget = Math.Round(budgetScore, 2),
            FuelEfficiency = Math.Round(mileageScore, 2),
            Safety = Math.Round(safetyScore, 2),
            Performance = Math.Round(perfScore, 2),
            Space = Math.Round(spaceScore, 2)
        };
    }

    private static List<string> BuildReasons(Car car, BuyerPreferencesDto prefs, SubScoresDto scores)
    {
        var reasons = new List<string>();

        if (car.Price <= prefs.MaxBudget)
            reasons.Add("Within budget");

        if (scores.Safety >= 0.8)
            reasons.Add("Strong safety rating");
        else if (scores.Safety >= 0.6)
            reasons.Add("Good safety rating");

        if (scores.FuelEfficiency >= 0.75)
            reasons.Add(prefs.PrimaryUse.Equals("City", StringComparison.OrdinalIgnoreCase)
                ? "Efficient for city driving"
                : "Excellent fuel efficiency");

        if (scores.Performance >= 0.75)
            reasons.Add("High performance");

        if (scores.Space >= 0.7)
            reasons.Add("Spacious interior");

        if (prefs.FuelTypes.Contains("EV") && car.FuelType == "EV")
            reasons.Add("Electric — zero emissions");

        if (reasons.Count == 0)
            reasons.Add("Matches your preferences");

        return reasons.Take(3).ToList();
    }
}
