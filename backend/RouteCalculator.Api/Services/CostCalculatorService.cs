using RouteCalculator.Api.Models;

namespace RouteCalculator.Api.Services;

/// <summary>
/// Calcula o custo estimado da viagem usando a fórmula de tarifa.
/// 
/// Fórmula:
///   Custo = Tarifa Base + (Distância × Preço/km) + (Duração × Preço/min)
/// 
/// Exemplo com tarifas padrão:
///   Viagem de 31.2 km em 42 min:
///   Custo = R$ 5,00 + (31.2 × R$ 1,50) + (42 × R$ 0,30)
///   Custo = R$ 5,00 + R$ 46,80 + R$ 12,60
///   Custo = R$ 64,40
/// </summary>
public class CostCalculatorService : ICostCalculatorService
{
    public (decimal Cost, string Breakdown) Calculate(double distanceKm, int durationMinutes, TariffSettings tariffs)
    {
        // 1. Calcular cada componente separadamente
        var baseCost = tariffs.BaseFare;
        var distanceCost = (decimal)distanceKm * tariffs.PerKm;
        var timeCost = durationMinutes * tariffs.PerMinute;

        // 2. Somar tudo
        var totalCost = baseCost + distanceCost + timeCost;

        // 3. Arredondar para 2 casas decimais
        totalCost = Math.Round(totalCost, 2);

        // 4. Montar a string de breakdown para mostrar ao usuário como foi calculado
        //    Exemplo: "Base: R$ 5,00 + 31.2 km × R$ 1,50 + 42 min × R$ 0,30"
        var breakdown = $"Base: R$ {baseCost:N2} + " +
                        $"{distanceKm:N1} km × R$ {tariffs.PerKm:N2} + " +
                        $"{durationMinutes} min × R$ {tariffs.PerMinute:N2}";

        return (totalCost, breakdown);
    }
}
