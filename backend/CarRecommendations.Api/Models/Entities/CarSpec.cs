namespace CarRecommendations.Api.Models.Entities;

public class CarSpec
{
    public int Id { get; set; }
    public int CarId { get; set; }
    public string Engine { get; set; } = string.Empty;
    public int Horsepower { get; set; }
    public int BootSpace { get; set; }
    public string Features { get; set; } = string.Empty;

    public Car? Car { get; set; }
}
