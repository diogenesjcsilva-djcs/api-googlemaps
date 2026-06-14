namespace RouteCalculator.Api.Models;

/// <summary>
/// Configurações de tarifa para cálculo do custo da viagem.
/// Os valores podem ser alterados pelo usuário via interface.
/// 
/// Fórmula do custo:
///   Custo = BaseFare + (distância em km × PerKm) + (duração em minutos × PerMinute)
/// 
/// Valores padrão inspirados em corridas de aplicativo.
/// </summary>
public class TariffSettings
{
    /// <summary>
    /// Tarifa base cobrada no início da corrida (valor fixo).
    /// Padrão: R$ 5,00
    /// </summary>
    public decimal BaseFare { get; set; } = 5.00m;

    /// <summary>
    /// Valor cobrado por quilômetro rodado.
    /// Padrão: R$ 1,50/km
    /// </summary>
    public decimal PerKm { get; set; } = 1.50m;

    /// <summary>
    /// Valor cobrado por minuto de viagem.
    /// Padrão: R$ 0,30/min
    /// </summary>
    public decimal PerMinute { get; set; } = 0.30m;
}
