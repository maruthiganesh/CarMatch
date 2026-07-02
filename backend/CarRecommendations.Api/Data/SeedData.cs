using CarRecommendations.Api.Models.Entities;

namespace CarRecommendations.Api.Data;

public static class SeedData
{
    public static void Seed(AppDbContext context)
    {
        if (context.Cars.Any()) return;

        var cars = GetCars();
        context.Cars.AddRange(cars);
        context.SaveChanges();
    }

    private static List<Car> GetCars()
    {
        var data = new (string Make, string Model, string Variant, int Year, decimal Price, string Body, string Fuel, string Trans, decimal Mileage, int Safety, int Seats, string Engine, int Hp, int Boot, string Features)[]
        {
            ("Toyota", "Corolla", "LE", 2024, 22000, "Sedan", "Petrol", "Automatic", 15.2m, 5, 5, "1.8L I4", 139, 371, "Apple CarPlay, Lane Assist, Adaptive Cruise"),
            ("Toyota", "RAV4", "XLE", 2024, 32000, "SUV", "Hybrid", "Automatic", 18.5m, 5, 5, "2.5L Hybrid", 219, 693, "AWD, Blind Spot Monitor, Power Liftgate"),
            ("Toyota", "Camry", "SE", 2024, 28000, "Sedan", "Petrol", "Automatic", 14.8m, 5, 5, "2.5L I4", 203, 428, "Sport Suspension, Wireless Charging"),
            ("Honda", "Civic", "Sport", 2024, 25000, "Sedan", "Petrol", "Manual", 16.1m, 5, 5, "1.5L Turbo", 180, 420, "Sunroof, Bose Audio, Honda Sensing"),
            ("Honda", "CR-V", "EX-L", 2024, 34000, "SUV", "Hybrid", "Automatic", 17.9m, 5, 5, "2.0L Hybrid", 204, 756, "Leather, Power Tailgate, AWD"),
            ("Honda", "Accord", "Touring", 2024, 36000, "Sedan", "Hybrid", "Automatic", 19.2m, 5, 5, "2.0L Hybrid", 212, 473, "Head-Up Display, Ventilated Seats"),
            ("Ford", "F-150", "XLT", 2024, 45000, "Truck", "Petrol", "Automatic", 11.5m, 4, 5, "3.5L V6", 400, 1311, "4WD, Tow Package, SYNC 4"),
            ("Ford", "Mustang", "GT", 2024, 42000, "Coupe", "Petrol", "Manual", 12.8m, 4, 4, "5.0L V8", 480, 382, "Performance Pack, MagneRide"),
            ("Ford", "Escape", "SEL", 2024, 29000, "SUV", "Hybrid", "Automatic", 17.4m, 5, 5, "2.5L Hybrid", 192, 651, "Ford Co-Pilot360, Panoramic Roof"),
            ("BMW", "3 Series", "330i", 2024, 45000, "Sedan", "Petrol", "Automatic", 13.5m, 5, 5, "2.0L Turbo", 255, 480, "M Sport, Live Cockpit Pro"),
            ("BMW", "X3", "xDrive30i", 2024, 48000, "SUV", "Petrol", "Automatic", 12.9m, 5, 5, "2.0L Turbo", 248, 645, "Panoramic Roof, Harman Kardon"),
            ("BMW", "i4", "eDrive40", 2024, 56000, "Sedan", "EV", "Automatic", 28.5m, 5, 5, "Electric", 335, 470, "Fast Charge, Driving Assistant Pro"),
            ("Mercedes-Benz", "C-Class", "C300", 2024, 47000, "Sedan", "Petrol", "Automatic", 13.2m, 5, 5, "2.0L Turbo", 255, 455, "MBUX, Burmester Sound"),
            ("Mercedes-Benz", "GLC", "GLC300", 2024, 49000, "SUV", "Petrol", "Automatic", 12.5m, 5, 5, "2.0L Turbo", 255, 591, "AIRMATIC, 360 Camera"),
            ("Audi", "A4", "Premium Plus", 2024, 42000, "Sedan", "Petrol", "Automatic", 14.1m, 5, 5, "2.0L Turbo", 201, 444, "Virtual Cockpit, Matrix LED"),
            ("Audi", "Q5", "Premium", 2024, 46000, "SUV", "Petrol", "Automatic", 13.0m, 5, 5, "2.0L Turbo", 261, 637, "Quattro AWD, Bang & Olufsen"),
            ("Volkswagen", "Golf", "GTI", 2024, 31000, "Hatchback", "Petrol", "Automatic", 15.8m, 5, 5, "2.0L Turbo", 241, 385, "Digital Cockpit, DCC Suspension"),
            ("Volkswagen", "Tiguan", "SE", 2024, 30000, "SUV", "Petrol", "Automatic", 14.5m, 5, 7, "2.0L Turbo", 184, 700, "Third Row, IQ.Drive"),
            ("Hyundai", "Elantra", "SEL", 2024, 22000, "Sedan", "Petrol", "Automatic", 16.5m, 5, 5, "2.0L I4", 147, 407, "Hyundai SmartSense, Wireless CarPlay"),
            ("Hyundai", "Tucson", "Limited", 2024, 33000, "SUV", "Hybrid", "Automatic", 18.0m, 5, 5, "1.6L Turbo Hybrid", 226, 702, "Panoramic Sunroof, Digital Key"),
            ("Hyundai", "Ioniq 5", "SEL", 2024, 42000, "SUV", "EV", "Automatic", 30.2m, 5, 5, "Electric", 320, 527, "800V Charging, V2L"),
            ("Kia", "K5", "GT-Line", 2024, 27000, "Sedan", "Petrol", "Automatic", 15.9m, 5, 5, "1.6L Turbo", 180, 434, "Highway Driving Assist, LED Headlights"),
            ("Kia", "Sportage", "SX", 2024, 32000, "SUV", "Hybrid", "Automatic", 17.6m, 5, 5, "1.6L Turbo Hybrid", 227, 714, "Bose Audio, Surround View"),
            ("Kia", "EV6", "Wind", 2024, 48000, "SUV", "EV", "Automatic", 29.8m, 5, 5, "Electric", 320, 520, "Ultra-Fast Charging, Augmented Reality HUD"),
            ("Tesla", "Model 3", "Long Range", 2024, 42000, "Sedan", "EV", "Automatic", 32.0m, 5, 5, "Electric", 346, 561, "Autopilot, Glass Roof, OTA Updates"),
            ("Tesla", "Model Y", "Performance", 2024, 52000, "SUV", "EV", "Automatic", 30.5m, 5, 5, "Electric", 456, 854, "Track Mode, Premium Audio"),
            ("Nissan", "Altima", "SV", 2024, 27000, "Sedan", "Petrol", "Automatic", 15.4m, 5, 5, "2.5L I4", 188, 428, "ProPILOT Assist, Zero Gravity Seats"),
            ("Nissan", "Rogue", "Platinum", 2024, 35000, "SUV", "Petrol", "Automatic", 14.8m, 5, 5, "1.5L Turbo", 201, 720, "ProPILOT, Around View Monitor"),
            ("Mazda", "Mazda3", "Premium", 2024, 26000, "Sedan", "Petrol", "Automatic", 16.3m, 5, 5, "2.5L I4", 186, 358, "Bose Audio, Head-Up Display"),
            ("Mazda", "CX-5", "Turbo", 2024, 36000, "SUV", "Petrol", "Automatic", 14.2m, 5, 5, "2.5L Turbo", 256, 634, "AWD, Leather, i-Activsense"),
            ("Subaru", "Outback", "Limited", 2024, 38000, "SUV", "Petrol", "Automatic", 14.6m, 5, 5, "2.5L I4", 182, 920, "Symmetrical AWD, EyeSight"),
            ("Subaru", "Forester", "Sport", 2024, 32000, "SUV", "Petrol", "Automatic", 15.1m, 5, 5, "2.5L I4", 182, 769, "X-Mode, DriverFocus"),
            ("Chevrolet", "Malibu", "LT", 2024, 25000, "Sedan", "Petrol", "Automatic", 15.0m, 4, 5, "1.5L Turbo", 160, 447, "Teen Driver, Wireless CarPlay"),
            ("Chevrolet", "Equinox", "RS", 2024, 30000, "SUV", "Petrol", "Automatic", 14.4m, 5, 5, "1.5L Turbo", 175, 638, "AWD, Safety Alert Seat"),
            ("Chevrolet", "Bolt EUV", "Premier", 2024, 28000, "SUV", "EV", "Automatic", 31.5m, 5, 5, "Electric", 200, 481, "Super Cruise, 360 Camera"),
            ("Jeep", "Wrangler", "Sahara", 2024, 40000, "SUV", "Petrol", "Automatic", 11.8m, 3, 5, "3.6L V6", 285, 548, "4x4, Removable Top, Off-Road Package"),
            ("Jeep", "Grand Cherokee", "Limited", 2024, 42000, "SUV", "Petrol", "Automatic", 12.5m, 5, 5, "3.6L V6", 293, 1067, "Quadra-Trac II, Uconnect 5"),
            ("Volvo", "S60", "B5", 2024, 42000, "Sedan", "Hybrid", "Automatic", 16.8m, 5, 5, "2.0L Mild Hybrid", 247, 442, "Pilot Assist, Bowers & Wilkins"),
            ("Volvo", "XC60", "B5", 2024, 46000, "SUV", "Hybrid", "Automatic", 15.5m, 5, 5, "2.0L Mild Hybrid", 247, 640, "AWD, Air Suspension, 360 Camera"),
            ("Lexus", "ES", "350", 2024, 43000, "Sedan", "Petrol", "Automatic", 14.5m, 5, 5, "3.5L V6", 302, 454, "Mark Levinson, Lexus Safety System+"),
            ("Lexus", "RX", "350", 2024, 48000, "SUV", "Hybrid", "Automatic", 16.2m, 5, 5, "2.5L Hybrid", 246, 612, "Panoramic Roof, Heads-Up Display"),
            ("Porsche", "Macan", "S", 2024, 65000, "SUV", "Petrol", "Automatic", 11.5m, 5, 5, "2.0L Turbo", 261, 503, "Sport Chrono, PASM"),
            ("Porsche", "911", "Carrera", 2024, 105000, "Coupe", "Petrol", "Automatic", 10.5m, 4, 4, "3.0L Turbo", 379, 132, "PDK, Sport Exhaust, Rear Axle Steering"),
            ("Mini", "Cooper", "S", 2024, 30000, "Hatchback", "Petrol", "Automatic", 17.2m, 4, 4, "2.0L Turbo", 189, 278, "Panoramic Roof, Harman Kardon"),
            ("Fiat", "500e", "La Prima", 2024, 34000, "Hatchback", "EV", "Automatic", 27.5m, 4, 4, "Electric", 117, 185, "Retro Design, Fast Charge"),
            ("Rivian", "R1S", "Adventure", 2024, 78000, "SUV", "EV", "Automatic", 28.0m, 5, 7, "Electric", 533, 1083, "Quad Motor, Off-Road, Camp Kitchen"),
        };

        var cars = new List<Car>();
        for (var i = 0; i < data.Length; i++)
        {
            var d = data[i];
            var id = i + 1;
            cars.Add(new Car
            {
                Id = id,
                Make = d.Make,
                Model = d.Model,
                Variant = d.Variant,
                Year = d.Year,
                Price = d.Price,
                BodyType = d.Body,
                FuelType = d.Fuel,
                Transmission = d.Trans,
                Mileage = d.Mileage,
                SafetyRating = d.Safety,
                SeatingCapacity = d.Seats,
                ImageUrl = $"https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400&h=250&fit=crop&auto=format&q=80&sig={id}",
                IsActive = true,
                Spec = new CarSpec
                {
                    Id = id,
                    CarId = id,
                    Engine = d.Engine,
                    Horsepower = d.Hp,
                    BootSpace = d.Boot,
                    Features = d.Features
                }
            });
        }

        return cars;
    }
}
