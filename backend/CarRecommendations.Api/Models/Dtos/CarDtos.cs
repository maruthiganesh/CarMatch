namespace CarRecommendations.Api.Models.Dtos;

public class CarDto
{
    public int Id { get; set; }
    public string Make { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string Variant { get; set; } = string.Empty;
    public int Year { get; set; }
    public decimal Price { get; set; }
    public string BodyType { get; set; } = string.Empty;
    public string FuelType { get; set; } = string.Empty;
    public string Transmission { get; set; } = string.Empty;
    public decimal Mileage { get; set; }
    public int SafetyRating { get; set; }
    public int SeatingCapacity { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public CarSpecDto? Spec { get; set; }
}

public class CarSpecDto
{
    public string Engine { get; set; } = string.Empty;
    public int Horsepower { get; set; }
    public int BootSpace { get; set; }
    public string Features { get; set; } = string.Empty;
}

public class CarFilterDto
{
    public string? BodyType { get; set; }
    public string? FuelType { get; set; }
    public decimal? MaxPrice { get; set; }
    public string? SortBy { get; set; }
}
