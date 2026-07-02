# CarMatch — Car Recommendation Platform

A full-stack car research assistant that helps confused buyers go from **"I don't know what to buy"** to **"I have a confident shortlist."**

## What We Built (and Why)

**CarMatch** guides buyers through a 5-step preference questionnaire, runs a rule-based recommendation engine against 45 seeded global cars, and presents a ranked shortlist with match scores and human-readable reasons.

| Feature | Description |
|---------|-------------|
| Questionnaire | 5-step wizard: budget → body type → fuel → seating/safety → priorities |
| Recommendation engine | Weighted scoring on budget, fuel efficiency, safety, performance, space |
| Top 3 hero cards | Best matches prominently displayed with match % and reason tags |
| Change priorities | Re-tune sliders on results page without redoing the wizard |
| Comparison table | Side-by-side spec comparison for 2–3 cars |
| Charts | Radar chart (car detail) and bar chart (compare view) |
| Favorites | Save up to 5 cars via localStorage |
| Search history | Last 5 questionnaire sessions, re-runnable |
| Browse catalog | Filter and sort full car catalog |

## What We Deliberately Cut

- User authentication / accounts
- Admin CRUD for car listings
- Real user reviews ingestion
- ML / vector-based recommendations
- Finance / EMI calculators
- Dealer integrations

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | Angular 18 + PrimeNG (Aura theme) | Rich UI components (stepper, charts, tables) out of the box |
| Backend | .NET 10 Web API | Strong typing, fast scaffolding, clean REST patterns |
| ORM | EF Core 10 | Migrations and seed data in minutes |
| Database | SQLite (file-based) | Zero infrastructure — `dotnet run` creates the DB |
| Pattern | Controller → Service → Repository | Separation of concerns, testable layers |

## Run Instructions

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/)

### 1. Start the API

```bash
cd backend/CarRecommendations.Api
dotnet run
```

API runs at **http://localhost:5000**. On first run, SQLite database is created and seeded with 45 cars.

### 2. Start the Frontend

```bash
cd car-ui
npm install
npm start
```

App runs at **http://localhost:4200**.

## Deploy API to Render (Docker)

1. Push the repo to GitHub
2. In Render: **New → Web Service** → connect repo
3. Settings:
   - **Root Directory:** `backend/CarRecommendations.Api`
   - **Runtime:** Docker
   - **Instance type:** Free (or paid)
4. Render auto-detects the `Dockerfile` and deploys
5. After deploy, test: `GET https://<your-service>.onrender.com/api/cars`

CORS already allows `https://carmatch-02072026.netlify.app`. Update `car-ui` API URL to your Render URL when ready.

**Note:** SQLite on Render uses ephemeral disk — the DB re-seeds on each redeploy (handled automatically on startup).

### Quick Test

1. Open http://localhost:4200
2. Click **Start Questionnaire**
3. Complete the 5 steps and submit
4. View your top 3 matches with reasons
5. Click **View Details** on any car
6. Heart a car to add to Favorites
7. Select cars for Compare (clone icon)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cars` | List cars (optional filters: bodyType, fuelType, maxPrice, sortBy) |
| GET | `/api/cars/{id}` | Get car by ID with specs |
| GET | `/api/cars/compare?ids=1,2,3` | Compare 2–3 cars side-by-side |
| POST | `/api/recommendations` | Get ranked recommendations from buyer preferences |

## AI Tool Usage

| Task | AI-assisted | Manual |
|------|------------|--------|
| Project scaffolding | Yes | — |
| Seed data generation | Yes | Reviewed for realism |
| Recommendation algorithm design | Partial | Weight tuning, reason logic |
| PrimeNG component wiring | Yes | UX flow decisions |
| API contract design | Partial | Final DTO shapes |
| Scoring weight tuning | — | Yes |

**Where AI helped most:** Boilerplate generation, seed data, PrimeNG integration, rapid iteration on component structure.

**Where AI got in the way:** Over-scoping initial suggestions (top 8 vs top 3), occasional PrimeNG v18 API mismatches requiring manual fixes.

## If I Had Another 4 Hours

1. Unit tests on `RecommendationService` scoring logic
2. Real car images per make/model
3. User accounts with saved searches persisted server-side
4. CI pipeline (GitHub Actions build + test)
5. Deploy to Railway/Render with live URL
6. Accessibility audit (ARIA labels, keyboard nav)

## Project Structure

```
Car Recomendations/
├── backend/CarRecommendations.Api/
│   ├── Controllers/          # CarsController, RecommendationsController
│   ├── Services/             # CarService, RecommendationService
│   ├── Repositories/         # CarRepository (EF Core)
│   ├── Models/               # Entities + DTOs
│   └── Data/                 # DbContext, SeedData, carrecs.db
└── car-ui/
    └── src/app/
        ├── core/             # Models, API service, storage
        ├── features/         # Landing, wizard, results, detail, browse, compare, favorites
        └── shared/           # Navbar, car card
```
