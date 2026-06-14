import axios from 'axios';

// ============================================================
// CONFIGURAÇÃO DO AXIOS
// ============================================================
// Criamos uma instância personalizada do Axios com configurações padrão.
// Todas as chamadas feitas com `api.get()` ou `api.post()` usam essa config.
//
// baseURL: "" (vazio) porque o proxy do Vite já redireciona /api para o backend.
// Em produção, colocaríamos a URL real do servidor aqui.
const api = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================
// FUNÇÕES DE API
// ============================================================

/**
 * Calcula a rota entre dois endereços.
 * 
 * Chama: POST /api/route/calculate
 * 
 * @param {string} origin - Endereço de origem
 * @param {string} destination - Endereço de destino  
 * @param {string} travelMode - Modo: "driving", "transit", "walking", "bicycling"
 * @returns {Promise<Object>} RouteResponse do backend com distância, tempo, custo, polyline
 * 
 * Exemplo de retorno:
 * {
 *   originAddress: "Av. Paulista, 1000...",
 *   destinationAddress: "Aeroporto de Guarulhos...",
 *   distanceKm: 31.2,
 *   durationMinutes: 42,
 *   durationText: "42 min",
 *   estimatedArrival: "18:05",
 *   estimatedCost: 64.40,
 *   costBreakdown: "Base: R$ 5,00 + 31.2 km × R$ 1,50 + 42 min × R$ 0,30",
 *   encodedPolyline: "~pvfFdd|sG...",
 *   steps: [{ instruction: "...", distance: "...", duration: "..." }]
 * }
 */
export async function calculateRoute(origin, destination, travelMode = 'driving') {
  try {
    const response = await api.post('/api/route/calculate', {
      origin,
      destination,
      travelMode,
    });
    // axios já parseia o JSON automaticamente — response.data é o objeto
    return { success: true, data: response.data };
  } catch (error) {
    // Extrair mensagem de erro do backend ou usar uma genérica
    const message = error.response?.data?.error
      || 'Erro ao calcular rota. Verifique os endereços e tente novamente.';
    return { success: false, error: message };
  }
}

/**
 * Busca as tarifas atuais do backend.
 * 
 * Chama: GET /api/route/tariffs
 * 
 * @returns {Promise<Object>} TariffSettings com baseFare, perKm, perMinute
 * 
 * Exemplo de retorno:
 * { baseFare: 5.00, perKm: 1.50, perMinute: 0.30 }
 */
export async function getTariffs() {
  try {
    const response = await api.get('/api/route/tariffs');
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: 'Erro ao carregar tarifas.' };
  }
}

/**
 * Atualiza as tarifas no backend.
 * 
 * Chama: PUT /api/route/tariffs
 * 
 * @param {Object} tariffs - Novas tarifas
 * @param {number} tariffs.baseFare - Tarifa base (R$)
 * @param {number} tariffs.perKm - Valor por km (R$)
 * @param {number} tariffs.perMinute - Valor por minuto (R$)
 * @returns {Promise<Object>} Tarifas atualizadas confirmadas pelo backend
 */
export async function updateTariffs(tariffs) {
  try {
    const response = await api.put('/api/route/tariffs', tariffs);
    return { success: true, data: response.data };
  } catch (error) {
    const message = error.response?.data?.error
      || 'Erro ao atualizar tarifas.';
    return { success: false, error: message };
  }
}

/**
 * Busca sugestões de endereço a partir de um input parcial.
 * 
 * Chama: GET /api/route/autocomplete?input=...
 * 
 * @param {string} input - Texto parcial digitado
 * @returns {Promise<Object>} Array de strings contendo sugestões de endereços
 */
export async function getAutocompleteSuggestions(input) {
  try {
    const response = await api.get('/api/route/autocomplete', {
      params: { input }
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: 'Erro ao carregar sugestões.' };
  }
}
