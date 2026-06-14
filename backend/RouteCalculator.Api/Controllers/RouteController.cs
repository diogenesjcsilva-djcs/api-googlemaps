using Microsoft.AspNetCore.Mvc;
using RouteCalculator.Api.Models;
using RouteCalculator.Api.Services;

namespace RouteCalculator.Api.Controllers;

/// <summary>
/// Controller principal da API de rotas.
/// 
/// [ApiController] → habilita comportamentos automáticos:
///   - Validação de model (retorna 400 se faltar campos obrigatórios)
///   - Binding automático do JSON do body para os parâmetros
///   
/// [Route("api/route")] → todos os endpoints deste controller começam com /api/route
/// </summary>
[ApiController]
[Route("api/route")]
public class RouteController : ControllerBase
{
    // Services injetados via construtor (Injeção de Dependência)
    private readonly IGoogleDirectionsService _directionsService;
    private readonly ICostCalculatorService _costCalculatorService;

    // Tarifas mantidas em memória (compartilhadas entre requisições)
    // Em produção, isso viria de um banco de dados
    private static TariffSettings _tariffs = new();

    /// <summary>
    /// Construtor — o ASP.NET Core injeta os services automaticamente.
    /// Isso é possível porque registramos os services no Program.cs (próxima etapa).
    /// </summary>
    public RouteController(
        IGoogleDirectionsService directionsService,
        ICostCalculatorService costCalculatorService)
    {
        _directionsService = directionsService;
        _costCalculatorService = costCalculatorService;
    }

    /// <summary>
    /// POST /api/route/calculate
    /// 
    /// Endpoint principal: recebe origem e destino, calcula a rota completa.
    /// 
    /// Fluxo:
    /// 1. Valida os dados de entrada
    /// 2. Chama o Google Directions API via service
    /// 3. Converte metros → km, segundos → minutos
    /// 4. Calcula a hora estimada de chegada
    /// 5. Calcula o custo usando as tarifas
    /// 6. Monta e retorna o RouteResponse
    /// 
    /// [FromBody] → diz ao ASP.NET: "leia o JSON do corpo da requisição e 
    ///              converta automaticamente para um objeto RouteRequest"
    /// </summary>
    [HttpPost("calculate")]
    public async Task<ActionResult<RouteResponse>> CalculateRoute([FromBody] RouteRequest request)
    {
        // 1. Validar entrada — origem e destino são obrigatórios
        if (string.IsNullOrWhiteSpace(request.Origin) || string.IsNullOrWhiteSpace(request.Destination))
        {
            // Retorna HTTP 400 (Bad Request) com mensagem de erro
            return BadRequest(new { error = "Origem e destino são obrigatórios." });
        }

        // 2. Chamar o Google Directions API
        var directions = await _directionsService.GetDirectionsAsync(
            request.Origin,
            request.Destination,
            request.TravelMode
        );

        // 3. Verificar se o Google encontrou uma rota
        if (directions == null)
        {
            // Retorna HTTP 404 (Not Found)
            return NotFound(new { error = "Não foi possível encontrar uma rota entre os endereços informados." });
        }

        // 4. Converter unidades:
        //    - metros → quilômetros (dividir por 1000)
        //    - segundos → minutos (dividir por 60)
        var distanceKm = directions.DistanceMeters / 1000.0;
        var durationMinutes = (int)Math.Ceiling(directions.DurationSeconds / 60.0);

        // 5. Calcular hora estimada de chegada
        //    Pega a hora atual e soma a duração da viagem
        //    Usa o fuso horário de Brasília (UTC-3)
        var brasiliaTimeZone = TimeZoneInfo.FindSystemTimeZoneById("E. South America Standard Time");
        var now = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, brasiliaTimeZone);
        var arrival = now.AddSeconds(directions.DurationSeconds);
        var estimatedArrival = arrival.ToString("HH:mm");

        // 6. Calcular o custo usando as tarifas atuais
        var (cost, breakdown) = _costCalculatorService.Calculate(distanceKm, durationMinutes, _tariffs);

        // 7. Montar a resposta completa
        var response = new RouteResponse
        {
            OriginAddress = directions.OriginAddress,
            DestinationAddress = directions.DestinationAddress,
            DistanceKm = Math.Round(distanceKm, 1),
            DurationMinutes = durationMinutes,
            DurationText = directions.DurationText,
            EstimatedArrival = estimatedArrival,
            EstimatedCost = cost,
            CostBreakdown = breakdown,
            EncodedPolyline = directions.EncodedPolyline,
            Steps = directions.Steps
        };

        // Retorna HTTP 200 (OK) com o JSON do response
        return Ok(response);
    }

    /// <summary>
    /// GET /api/route/autocomplete
    /// 
    /// Endpoint de proxy para buscar sugestões de endereços de forma segura.
    /// Chamado pelo frontend à medida que o usuário digita nos inputs de endereço.
    /// </summary>
    [HttpGet("autocomplete")]
    public async Task<ActionResult<List<string>>> Autocomplete([FromQuery] string input)
    {
        if (string.IsNullOrWhiteSpace(input))
        {
            return Ok(new List<string>());
        }

        var suggestions = await _directionsService.GetAutocompleteSuggestionsAsync(input);
        return Ok(suggestions);
    }

    /// <summary>
    /// GET /api/route/tariffs
    /// 
    /// Retorna as tarifas atuais.
    /// O frontend chama isso ao carregar para mostrar os valores no painel de tarifas.
    /// </summary>
    [HttpGet("tariffs")]
    public ActionResult<TariffSettings> GetTariffs()
    {
        return Ok(_tariffs);
    }

    /// <summary>
    /// PUT /api/route/tariffs
    /// 
    /// Atualiza as tarifas em memória.
    /// O frontend chama isso quando o usuário altera os valores no painel de tarifas.
    /// 
    /// Nota: as tarifas são armazenadas em memória (variável static),
    /// então são resetadas se a aplicação reiniciar.
    /// Em produção, salvaríamos em banco de dados.
    /// </summary>
    [HttpPut("tariffs")]
    public ActionResult<TariffSettings> UpdateTariffs([FromBody] TariffSettings newTariffs)
    {
        // Validar que os valores fazem sentido
        if (newTariffs.BaseFare < 0 || newTariffs.PerKm < 0 || newTariffs.PerMinute < 0)
        {
            return BadRequest(new { error = "Os valores de tarifa não podem ser negativos." });
        }

        // Atualizar as tarifas em memória
        _tariffs = newTariffs;

        return Ok(_tariffs);
    }
}
