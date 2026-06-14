using RouteCalculator.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// ============================================================
// 1. REGISTRAR SERVIÇOS (Injeção de Dependência)
// ============================================================
// Aqui dizemos ao ASP.NET Core: "quando alguém pedir uma interface,
// entregue esta implementação". Isso é o que permite o Controller
// receber os services pelo construtor automaticamente.
//
// AddHttpClient<Interface, Implementação>() faz duas coisas:
//   a) Registra o service no container de DI
//   b) Injeta um HttpClient gerenciado no construtor do service

builder.Services.AddHttpClient<IGoogleDirectionsService, GoogleDirectionsService>();

// AddSingleton → cria UMA instância que é reutilizada em todas as requisições
// Usamos Singleton porque o CostCalculatorService não tem estado (é stateless)
builder.Services.AddSingleton<ICostCalculatorService, CostCalculatorService>();

// Registra os Controllers (necessário para que o ASP.NET Core encontre o RouteController)
builder.Services.AddControllers();

// ============================================================
// 2. CONFIGURAR CORS
// ============================================================
// Permite que o frontend React (rodando em outra porta) chame nossa API.
// Sem isso, o navegador bloquearia as requisições por segurança.
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            // Origens permitidas: React dev server (Vite)
            .WithOrigins("http://localhost:5173", "http://localhost:3000")
            // Permite qualquer header (Content-Type, etc.)
            .AllowAnyHeader()
            // Permite qualquer método HTTP (GET, POST, PUT, DELETE)
            .AllowAnyMethod();
    });
});

// ============================================================
// CONSTRUIR A APLICAÇÃO
// ============================================================
var app = builder.Build();

// ============================================================
// 3. CONFIGURAR O PIPELINE DE REQUISIÇÕES
// ============================================================
// A ordem importa! Cada middleware processa a requisição na sequência.

// Ativa o CORS (deve vir antes dos Controllers)
app.UseCors("AllowFrontend");

// Mapeia os Controllers para que respondam às rotas configuradas
app.MapControllers();

// ============================================================
// 4. INICIAR A APLICAÇÃO
// ============================================================
// Por padrão, roda na porta 5062 (definida no launchSettings.json)
app.Run();
