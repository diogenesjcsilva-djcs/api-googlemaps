namespace RouteCalculator.Api.Models;

/// <summary>
/// Resposta completa do cálculo de rota enviada ao frontend.
/// Contém distância, tempo, custo e a polyline para desenhar no mapa.
/// </summary>
public class RouteResponse
{
    /// <summary>
    /// Endereço de origem formatado pelo Google (mais completo que o digitado).
    /// </summary>
    public string OriginAddress { get; set; } = string.Empty;

    /// <summary>
    /// Endereço de destino formatado pelo Google.
    /// </summary>
    public string DestinationAddress { get; set; } = string.Empty;

    /// <summary>
    /// Distância total da rota em quilômetros.
    /// Exemplo: 31.2
    /// </summary>
    public double DistanceKm { get; set; }

    /// <summary>
    /// Duração total da viagem em minutos (valor numérico para cálculos).
    /// Exemplo: 42
    /// </summary>
    public int DurationMinutes { get; set; }

    /// <summary>
    /// Duração formatada em texto legível (vem direto do Google).
    /// Exemplo: "42 min" ou "1 hora 15 min"
    /// </summary>
    public string DurationText { get; set; } = string.Empty;

    /// <summary>
    /// Hora estimada de chegada no formato HH:mm.
    /// Calculada como: hora atual + duração da viagem.
    /// Exemplo: "18:05"
    /// </summary>
    public string EstimatedArrival { get; set; } = string.Empty;

    /// <summary>
    /// Valor estimado do trajeto em reais.
    /// Fórmula: BaseFare + (DistanceKm × PerKm) + (DurationMinutes × PerMinute)
    /// </summary>
    public decimal EstimatedCost { get; set; }

    /// <summary>
    /// Detalhamento do cálculo do custo para exibição.
    /// Exemplo: "Base: R$ 5,00 + 31.2 km × R$ 1,50 + 42 min × R$ 0,30"
    /// </summary>
    public string CostBreakdown { get; set; } = string.Empty;

    /// <summary>
    /// Polyline codificada que representa o traçado da rota no mapa.
    /// O frontend decodifica essa string para desenhar a linha no Google Maps.
    /// Formato: Encoded Polyline Algorithm do Google.
    /// </summary>
    public string EncodedPolyline { get; set; } = string.Empty;

    /// <summary>
    /// Lista de passos da rota com instruções passo-a-passo.
    /// Exemplo: "Siga pela Av. Paulista", "Vire à direita na R. Augusta"
    /// </summary>
    public List<RouteStep> Steps { get; set; } = new();
}

/// <summary>
/// Um passo individual da rota (uma instrução de navegação).
/// </summary>
public class RouteStep
{
    /// <summary>
    /// Instrução em texto HTML (ex: "Vire à <b>direita</b> na <b>R. Augusta</b>").
    /// </summary>
    public string Instruction { get; set; } = string.Empty;

    /// <summary>
    /// Distância deste trecho específico (ex: "1.2 km").
    /// </summary>
    public string Distance { get; set; } = string.Empty;

    /// <summary>
    /// Duração deste trecho específico (ex: "3 min").
    /// </summary>
    public string Duration { get; set; } = string.Empty;
}
