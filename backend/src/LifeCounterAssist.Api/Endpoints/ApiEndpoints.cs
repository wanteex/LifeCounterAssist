using LifeCounterAssist.Api.Services;

namespace LifeCounterAssist.Api.Endpoints;

/// <summary>HTTP API surface. Anonymous: no authentication.</summary>
public static class ApiEndpoints
{
    /// <summary>Maps the HTTP API.</summary>
    /// <param name="app">Route builder.</param>
    /// <returns>The same builder.</returns>
    public static IEndpointRouteBuilder MapApi(this IEndpointRouteBuilder app)
    {
        var games = app.MapGroup("/api/games");

        games.MapGet("/", (GameService service) => service.List());
        games.MapPost("/", (CreateGameRequest request, GameService service, CancellationToken ct) =>
            service.CreateAsync(request, ct));
        games.MapPost("/{id}/join", (string id, JoinGameRequest request, GameService service, CancellationToken ct) =>
            service.JoinAsync(id, request, ct));
        games.MapGet("/{id}", (string id, GameService service) => service.Get(id));
        games.MapPost("/{id}/reclaims", (string id, ReclaimRequestBody request, GameService service, CancellationToken ct) =>
            service.RequestReclaimAsync(id, request.Name, ct));
        games.MapPost("/{id}/reclaims/collect", (string id, CollectReclaimBody request, GameService service, CancellationToken ct) =>
            service.CollectReclaimAsync(id, request.RequestToken, ct));

        return app;
    }
}

/// <summary>Body of a seat reclaim request.</summary>
/// <param name="Name">Display name of the seat.</param>
public sealed record ReclaimRequestBody(string Name);

/// <summary>Body of a reclaim collection.</summary>
/// <param name="RequestToken">Ticket secret.</param>
public sealed record CollectReclaimBody(string RequestToken);
