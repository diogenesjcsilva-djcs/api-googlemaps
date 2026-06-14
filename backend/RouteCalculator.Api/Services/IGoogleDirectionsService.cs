using RouteCalculator.Api.Models;

namespace RouteCalculator.Api.Services;

/// <summary>
/// Contrato para o serviço que consulta o Google Directions API.
/// 
/// Por que usar interface?
/// 1. Injeção de dependência — o ASP.NET Core precisa da interface para registrar o serviço
/// 2. Testabilidade — podemos criar um "fake" para testes sem chamar o Google de verdade
/// 3. Desacoplamento — o Controller não precisa saber COMO a rota é calculada
/// </summary>
public interface IGoogleDirectionsService
{
    /// <summary>
    /// Consulta o Google Directions API e retorna os dados da rota.
    /// </summary>
    /// <param name="origin">Endereço de origem</param>
    /// <param name="destination">Endereço de destino</param>
    /// <param name="travelMode">Modo: driving, transit, walking, bicycling</param>
    /// <returns>Dados da rota ou null se não encontrar</returns>
    Task<DirectionsResult?> GetDirectionsAsync(string origin, string destination, string travelMode);

    /// <summary>
    /// Consulta o Google Places API (New) e retorna sugestões de endereço com base no input.
    /// </summary>
    /// <param name="input">O texto que o usuário começou a digitar</param>
    /// <returns>Uma lista de strings com sugestões de endereços formatados</returns>
    Task<List<string>> GetAutocompleteSuggestionsAsync(string input);
}
