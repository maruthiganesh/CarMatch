using CarRecommendations.Api.Models.Dtos;
using CarRecommendations.Api.Repositories;

namespace CarRecommendations.Api.Services;

public class CarService : ICarService
{
    private readonly ICarRepository _repository;

    public CarService(ICarRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<CarDto>> GetAllAsync(CarFilterDto filter)
    {
        var cars = await _repository.GetFilteredAsync(filter);
        return cars.Select(CarMapper.ToDto).ToList();
    }

    public async Task<CarDto?> GetByIdAsync(int id)
    {
        var car = await _repository.GetByIdAsync(id);
        return car == null ? null : CarMapper.ToDto(car);
    }

    public async Task<CompareResultDto?> CompareAsync(int[] ids)
    {
        if (ids.Length < 2 || ids.Length > 3)
            return null;

        var cars = await _repository.GetByIdsAsync(ids);
        if (cars.Count < 2)
            return null;

        var ordered = ids
            .Select(id => cars.FirstOrDefault(c => c.Id == id))
            .Where(c => c != null)
            .Select(c => CarMapper.ToDto(c!))
            .ToList();

        var rows = new List<CompareRowDto>
        {
            BuildRow("Price", ordered, c => $"${c.Price:N0}", lowerIsBetter: true),
            BuildRow("Body Type", ordered, c => c.BodyType),
            BuildRow("Fuel Type", ordered, c => c.FuelType),
            BuildRow("Fuel Efficiency", ordered, c => $"{c.Mileage} km/L"),
            BuildRow("Safety Rating", ordered, c => $"{c.SafetyRating}/5"),
            BuildRow("Seating", ordered, c => $"{c.SeatingCapacity} seats"),
            BuildRow("Horsepower", ordered, c => c.Spec != null ? $"{c.Spec.Horsepower} hp" : "N/A"),
            BuildRow("Boot Space", ordered, c => c.Spec != null ? $"{c.Spec.BootSpace} L" : "N/A"),
            BuildRow("Engine", ordered, c => c.Spec?.Engine ?? "N/A"),
            BuildRow("Transmission", ordered, c => c.Transmission),
        };

        return new CompareResultDto { Cars = ordered, Rows = rows };
    }

    private static CompareRowDto BuildRow(string label, List<CarDto> cars, Func<CarDto, string> selector, bool lowerIsBetter = false)
    {
        var values = cars.Select(selector).ToList();
        string? bestIndex = null;

        if (label == "Price" && cars.All(c => c.Price > 0))
        {
            var min = cars.Min(c => c.Price);
            bestIndex = cars.FindIndex(c => c.Price == min).ToString();
        }
        else if (label == "Fuel Efficiency")
        {
            var max = cars.Max(c => c.Mileage);
            bestIndex = cars.FindIndex(c => c.Mileage == max).ToString();
        }
        else if (label == "Safety Rating")
        {
            var max = cars.Max(c => c.SafetyRating);
            bestIndex = cars.FindIndex(c => c.SafetyRating == max).ToString();
        }
        else if (label == "Horsepower" && cars.All(c => c.Spec != null))
        {
            var max = cars.Max(c => c.Spec!.Horsepower);
            bestIndex = cars.FindIndex(c => c.Spec!.Horsepower == max).ToString();
        }
        else if (label == "Boot Space" && cars.All(c => c.Spec != null))
        {
            var max = cars.Max(c => c.Spec!.BootSpace);
            bestIndex = cars.FindIndex(c => c.Spec!.BootSpace == max).ToString();
        }

        return new CompareRowDto { Label = label, Values = values, BestIndex = bestIndex };
    }
}
