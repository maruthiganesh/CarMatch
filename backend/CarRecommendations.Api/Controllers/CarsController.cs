using CarRecommendations.Api.Models.Dtos;
using CarRecommendations.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace CarRecommendations.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CarsController : ControllerBase
{
    private readonly ICarService _carService;

    public CarsController(ICarService carService)
    {
        _carService = carService;
    }

    [HttpGet]
    public async Task<ActionResult<List<CarDto>>> GetAll(
        [FromQuery] string? bodyType,
        [FromQuery] string? fuelType,
        [FromQuery] decimal? maxPrice,
        [FromQuery] string? sortBy)
    {
        var filter = new CarFilterDto
        {
            BodyType = bodyType,
            FuelType = fuelType,
            MaxPrice = maxPrice,
            SortBy = sortBy
        };
        var cars = await _carService.GetAllAsync(filter);
        return Ok(cars);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CarDto>> GetById(int id)
    {
        var car = await _carService.GetByIdAsync(id);
        if (car == null) return NotFound();
        return Ok(car);
    }

    [HttpGet("compare")]
    public async Task<ActionResult<CompareResultDto>> Compare([FromQuery] string ids)
    {
        var idArray = ids.Split(',', StringSplitOptions.RemoveEmptyEntries)
            .Select(s => int.TryParse(s.Trim(), out var id) ? id : 0)
            .Where(id => id > 0)
            .ToArray();

        var result = await _carService.CompareAsync(idArray);
        if (result == null) return BadRequest("Provide 2-3 valid car IDs.");
        return Ok(result);
    }
}
