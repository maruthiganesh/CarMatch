# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY CarRecommendations.Api.csproj .
RUN dotnet restore

COPY . .
RUN dotnet publish -c Release -o /app/publish --no-restore

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

# Writable directory for SQLite on Render (ephemeral disk; re-seeds on deploy)
RUN mkdir -p /app/data

COPY --from=build /app/publish .

ENV ASPNETCORE_ENVIRONMENT=Production
ENV ConnectionStrings__DefaultConnection=Data Source=/app/data/carrecs.db

EXPOSE 8080

# Render injects PORT at runtime; fallback to 8080 for local docker runs
ENTRYPOINT ["sh", "-c", "dotnet CarRecommendations.Api.dll --urls http://0.0.0.0:${PORT:-8080}"]
