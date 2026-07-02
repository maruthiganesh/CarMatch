using CarRecommendations.Api.Models.Dtos;
using CarRecommendations.Api.Models.Entities;

namespace CarRecommendations.Api.Services;

public static class CarMapper
{
    public static CarDto ToDto(Car car) => new()
    {
        Id = car.Id,
        Make = car.Make,
        Model = car.Model,
        Variant = car.Variant,
        Year = car.Year,
        Price = car.Price,
        BodyType = car.BodyType,
        FuelType = car.FuelType,
        Transmission = car.Transmission,
        Mileage = car.Mileage,
        SafetyRating = car.SafetyRating,
        SeatingCapacity = car.SeatingCapacity,
        ImageUrl = car.ImageUrl,
        Spec = car.Spec == null ? null : new CarSpecDto
        {
            Engine = car.Spec.Engine,
            Horsepower = car.Spec.Horsepower,
            BootSpace = car.Spec.BootSpace,
            Features = car.Spec.Features
        }
    };
}
