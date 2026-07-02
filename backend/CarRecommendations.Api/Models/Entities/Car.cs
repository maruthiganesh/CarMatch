namespace CarRecommendations.Api.Models.Entities;

public class Car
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
    public bool IsActive { get; set; } = true;

    public CarSpec? Spec { get; set; }
}
