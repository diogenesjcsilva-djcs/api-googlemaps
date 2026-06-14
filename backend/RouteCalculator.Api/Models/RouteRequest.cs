namespace RouteCalculator.Api.Models;

/// <summary>
/// Dados enviados pelo frontend para calcular uma rota.
/// </summary>
public class RouteRequest
{
    /// <summary>
    /// Endereço de origem (texto livre ou endereço formatado).
    /// Exemplo: "Av. Paulista, 1000, São Paulo"
    /// </summary>
    public string Origin { get; set; } = string.Empty;

    /// <summary>
    /// Endereço de destino.
    /// Exemplo: "Aeroporto de Guarulhos, SP"
    /// </summary>
    public string Destination { get; set; } = string.Empty;

    /// <summary>
    /// Modo de viagem: "driving" (carro), "transit" (transporte público),
    /// "walking" (a pé), "bicycling" (bicicleta).
    /// Padrão: "driving"
    /// </summary>
    public string TravelMode { get; set; } = "driving";
}
