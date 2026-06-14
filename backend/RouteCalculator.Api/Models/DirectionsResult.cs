namespace RouteCalculator.Api.Models;

/// <summary>
/// Resultado bruto da consulta ao Google Directions API.
/// Usado internamente entre os services (não é exposto ao frontend).
/// Contém os dados crus antes do cálculo de custo.
/// </summary>
public class DirectionsResult
{
    /// <summary>
    /// Endereço de origem formatado pelo Google.
    /// O Google retorna o endereço completo mesmo se o usuário digitou parcial.
    /// Exemplo: usuário digita "Paulista 1000" → Google retorna "Av. Paulista, 1000 - Bela Vista, São Paulo - SP, Brasil"
    /// </summary>
    public string OriginAddress { get; set; } = string.Empty;

    /// <summary>
    /// Endereço de destino formatado pelo Google.
    /// </summary>
    public string DestinationAddress { get; set; } = string.Empty;

    /// <summary>
    /// Distância total em metros (valor bruto do Google).
    /// Exemplo: 31200 (= 31.2 km)
    /// Guardamos em metros para precisão; convertemos para km na hora de exibir.
    /// </summary>
    public int DistanceMeters { get; set; }

    /// <summary>
    /// Distância formatada em texto legível (vem do Google).
    /// Exemplo: "31,2 km"
    /// </summary>
    public string DistanceText { get; set; } = string.Empty;

    /// <summary>
    /// Duração total em segundos (valor bruto do Google).
    /// Exemplo: 2520 (= 42 minutos)
    /// Guardamos em segundos para precisão; convertemos para minutos na hora de exibir.
    /// </summary>
    public int DurationSeconds { get; set; }

    /// <summary>
    /// Duração formatada em texto legível (vem do Google).
    /// Exemplo: "42 min" ou "1 hora 15 min"
    /// </summary>
    public string DurationText { get; set; } = string.Empty;

    /// <summary>
    /// Polyline codificada — string compacta que representa o traçado da rota.
    /// O frontend decodifica para desenhar a linha no mapa.
    /// </summary>
    public string EncodedPolyline { get; set; } = string.Empty;

    /// <summary>
    /// Instruções de navegação passo-a-passo.
    /// </summary>
    public List<RouteStep> Steps { get; set; } = new();
}
