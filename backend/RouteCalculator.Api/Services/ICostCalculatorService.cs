using RouteCalculator.Api.Models;

namespace RouteCalculator.Api.Services;

/// <summary>
/// Contrato para o serviço de cálculo de custo da viagem.
/// </summary>
public interface ICostCalculatorService
{
    /// <summary>
    /// Calcula o custo estimado da viagem.
    /// </summary>
    /// <param name="distanceKm">Distância em quilômetros</param>
    /// <param name="durationMinutes">Duração em minutos</param>
    /// <param name="tariffs">Tarifas a serem aplicadas</param>
    /// <returns>
    /// Tupla com:
    /// - Cost: valor total em reais
    /// - Breakdown: string explicando o cálculo
    /// </returns>
    (decimal Cost, string Breakdown) Calculate(double distanceKm, int durationMinutes, TariffSettings tariffs);
}
