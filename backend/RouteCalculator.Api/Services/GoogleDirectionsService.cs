using System.Text;
using System.Text.Json;
using RouteCalculator.Api.Models;

namespace RouteCalculator.Api.Services;

/// <summary>
/// Serviço de integração com o Google Maps Platform usando as novas APIs:
///   - Google Routes API v2: para cálculo e traçado de rotas
///   - Google Places API (New): para o proxy de autocomplete de endereços
/// </summary>
public class GoogleDirectionsService : IGoogleDirectionsService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;

    private const string RoutesUrl = "https://routes.googleapis.com/directions/v2:computeRoutes";
    private const string PlacesUrl = "https://places.googleapis.com/v1/places:autocomplete";

    public GoogleDirectionsService(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _apiKey = configuration["GoogleMaps:ApiKey"]
            ?? throw new InvalidOperationException(
                "A chave 'GoogleMaps:ApiKey' não foi encontrada no appsettings.json. " +
                "Adicione sua API Key do Google Maps.");
    }

    /// <summary>
    /// Consulta a nova Google Routes API v2
    /// </summary>
    public async Task<DirectionsResult?> GetDirectionsAsync(string origin, string destination, string travelMode)
    {
        // 1. Mapear o modo de viagem para os valores esperados pela Routes API v2
        string googleMode = travelMode.ToLower() switch
        {
            "driving" => "DRIVE",
            "transit" => "TRANSIT",
            "walking" => "WALK",
            "bicycling" => "BICYCLE",
            _ => "DRIVE"
        };

        // 2. Montar o corpo da requisição JSON
        var requestBody = new
        {
            origin = new { address = origin },
            destination = new { address = destination },
            travelMode = googleMode
        };

        var requestContent = new StringContent(
            JsonSerializer.Serialize(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        // 3. Configurar a requisição HTTP com cabeçalhos obrigatórios
        var request = new HttpRequestMessage(HttpMethod.Post, RoutesUrl);
        request.Content = requestContent;
        request.Headers.Add("X-Goog-Api-Key", _apiKey);
        // O FieldMask é obrigatório na Routes API v2 para definir os campos de retorno
        request.Headers.Add("X-Goog-FieldMask", "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline");

        // 4. Enviar a requisição
        var response = await _httpClient.SendAsync(request);
        if (!response.IsSuccessStatusCode)
        {
            // Em caso de erro na API do Google (ex: 400 ou 403), lemos o conteúdo para logar
            var errorContent = await response.Content.ReadAsStringAsync();
            Console.WriteLine($"Erro ao chamar Google Routes API: {response.StatusCode} - {errorContent}");
            return null;
        }

        var json = await response.Content.ReadAsStringAsync();

        // 5. Parsear os resultados da Routes API v2
        using var document = JsonDocument.Parse(json);
        var root = document.RootElement;

        if (!root.TryGetProperty("routes", out var routesElement) || routesElement.GetArrayLength() == 0)
        {
            return null; // Nenhuma rota encontrada
        }

        var route = routesElement[0];

        // Duração vem como string "1522s", precisamos extrair o número
        string durationStr = route.GetProperty("duration").GetString() ?? "0s";
        int durationSeconds = 0;
        if (durationStr.EndsWith("s"))
        {
            var secondsPart = durationStr.TrimEnd('s');
            if (double.TryParse(secondsPart, System.Globalization.CultureInfo.InvariantCulture, out double parsedSecs))
            {
                durationSeconds = (int)parsedSecs;
            }
        }

        int distanceMeters = route.GetProperty("distanceMeters").GetInt32();
        string encodedPolyline = route.GetProperty("polyline").GetProperty("encodedPolyline").GetString() ?? string.Empty;

        // 6. Formatar valores legíveis
        double distanceKm = distanceMeters / 1000.0;
        string distanceText = $"{distanceKm:N1} km";

        int minutes = (int)Math.Ceiling(durationSeconds / 60.0);
        string durationText = minutes >= 60 
            ? $"{(minutes / 60)}h {(minutes % 60)} min" 
            : $"{minutes} min";

        return new DirectionsResult
        {
            // Como a API v2 não retorna endereço por geocodificação no básico,
            // assumimos os endereços informados no request (que já vieram formatados do autocomplete)
            OriginAddress = origin,
            DestinationAddress = destination,
            DistanceMeters = distanceMeters,
            DistanceText = distanceText,
            DurationSeconds = durationSeconds,
            DurationText = durationText,
            EncodedPolyline = encodedPolyline,
            Steps = new List<RouteStep>() // A Routes API v2 não necessita de steps para exibição no frontend
        };
    }

    /// <summary>
    /// Consulta a nova Places API (New) Autocomplete
    /// </summary>
    public async Task<List<string>> GetAutocompleteSuggestionsAsync(string input)
    {
        var suggestionsList = new List<string>();

        if (string.IsNullOrWhiteSpace(input))
        {
            return suggestionsList;
        }

        // 1. Montar o corpo da requisição JSON
        var requestBody = new
        {
            input = input
        };

        var requestContent = new StringContent(
            JsonSerializer.Serialize(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        // 2. Configurar requisição com API Key
        var request = new HttpRequestMessage(HttpMethod.Post, PlacesUrl);
        request.Content = requestContent;
        request.Headers.Add("X-Goog-Api-Key", _apiKey);
        // O FieldMask é obrigatório na nova Places API (New) Autocomplete
        request.Headers.Add("X-Goog-FieldMask", "suggestions.placePrediction.text");

        // 3. Enviar requisição
        var response = await _httpClient.SendAsync(request);
        if (!response.IsSuccessStatusCode)
        {
            var errorContent = await response.Content.ReadAsStringAsync();
            Console.WriteLine($"Erro ao chamar Google Places Autocomplete: {response.StatusCode} - {errorContent}");
            return suggestionsList;
        }

        var json = await response.Content.ReadAsStringAsync();

        // 4. Parsear as sugestões
        using var document = JsonDocument.Parse(json);
        var root = document.RootElement;

        if (root.TryGetProperty("suggestions", out var suggestionsElement))
        {
            foreach (var suggestion in suggestionsElement.EnumerateArray())
            {
                if (suggestion.TryGetProperty("placePrediction", out var predictionElement) &&
                    predictionElement.TryGetProperty("text", out var textElement) &&
                    textElement.TryGetProperty("text", out var innerTextElement))
                {
                    var text = innerTextElement.GetString();
                    if (!string.IsNullOrEmpty(text))
                    {
                        suggestionsList.Add(text);
                    }
                }
            }
        }

        return suggestionsList;
    }
}
