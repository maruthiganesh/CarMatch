namespace CarRecommendations.Api.Models.Dtos;

public class BuyerPreferencesDto
{
    public decimal? MinBudget { get; set; }
    public decimal MaxBudget { get; set; }
    public List<string> BodyTypes { get; set; } = [];
    public List<string> FuelTypes { get; set; } = [];
    public int MinSeating { get; set; } = 4;
    public int MinSafetyRating { get; set; } = 1;
    public string PrimaryUse { get; set; } = "Mixed";
    public PriorityWeightsDto Priorities { get; set; } = new();
}

public class PriorityWeightsDto
{
    public int Budget { get; set; } = 5;
    public int FuelEfficiency { get; set; } = 5;
    public int Safety { get; set; } = 5;
    public int Performance { get; set; } = 5;
    public int Space { get; set; } = 5;
}
