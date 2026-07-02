namespace CarRecommendations.Api.Models.Dtos;

public class RecommendationResultDto
{
    public List<CarRecommendationDto> Recommendations { get; set; } = [];
    public bool RelaxedFilters { get; set; }
    public string? Message { get; set; }
}

public class CarRecommendationDto
{
    public CarDto Car { get; set; } = new();
    public int MatchPercent { get; set; }
    public List<string> MatchReasons { get; set; } = [];
    public SubScoresDto SubScores { get; set; } = new();
}

public class SubScoresDto
{
    public double Budget { get; set; }
    public double FuelEfficiency { get; set; }
    public double Safety { get; set; }
    public double Performance { get; set; }
    public double Space { get; set; }
}

public class CompareResultDto
{
    public List<CarDto> Cars { get; set; } = [];
    public List<CompareRowDto> Rows { get; set; } = [];
}

public class CompareRowDto
{
    public string Label { get; set; } = string.Empty;
    public List<string> Values { get; set; } = [];
    public string? BestIndex { get; set; }
}
