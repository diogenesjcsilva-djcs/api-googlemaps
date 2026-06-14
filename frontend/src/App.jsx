import { useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import RouteForm from './components/RouteForm';
import ResultsPanel from './components/ResultsPanel';
import TariffSettings from './components/TariffSettings';
import MapView from './components/MapView';
import { calculateRoute } from './services/api';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const isApiKeyDefault = !GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY === 'SUA_API_KEY_AQUI';

export default function App() {
  const [routeData, setRouteData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastQuery, setLastQuery] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Calcula a rota chamando o backend
  const handleCalculateRoute = async ({ origin, destination, travelMode }) => {
    setIsLoading(true);
    setError(null);
    setLastQuery({ origin, destination, travelMode });

    const response = await calculateRoute(origin, destination, travelMode);
    setIsLoading(false);

    if (response.success) {
      setRouteData(response.data);
    } else {
      setError(response.error);
      setRouteData(null);
    }
  };

  // Recalcula a rota quando as tarifas mudam
  const handleTariffsChange = async () => {
    if (!lastQuery) return;
    setIsLoading(true);
    const response = await calculateRoute(lastQuery.origin, lastQuery.destination, lastQuery.travelMode);
    setIsLoading(false);
    if (response.success) {
      setRouteData(response.data);
    }
  };

  return (
    <APIProvider apiKey={isApiKeyDefault ? '' : GOOGLE_MAPS_API_KEY}>
      <div className="app-layout">
        {/* Botão de Toggle da Sidebar (visível apenas em tablets) */}
        <button
          className="sidebar-toggle"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? "Abrir menu" : "Fechar menu"}
          aria-label={sidebarCollapsed ? "Abrir menu" : "Fechar menu"}
        >
          {sidebarCollapsed ? '☰' : '✕'}
        </button>

        {/* Barra Lateral (Sidebar) */}
        <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <header className="sidebar-header">
            <span style={{ fontSize: '1.8rem' }}>🗺️</span>
            <h1 className="app-title">Route Calculator</h1>
          </header>

          <div className="sidebar-content">
            {/* Aviso de API Key não configurada */}
            {isApiKeyDefault && (
              <div
                className="glass-card"
                style={{
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  background: 'rgba(245, 158, 11, 0.05)',
                  fontSize: '0.85rem',
                  color: 'var(--warning)',
                  padding: 'var(--space-md)'
                }}
              >
                ⚠️ <strong>Atenção:</strong> Insira sua chave do Google Maps no arquivo <code>frontend/.env</code> para habilitar o mapa e o autocomplete.
              </div>
            )}

            {/* Formulário de Rota */}
            <RouteForm onSubmit={handleCalculateRoute} isLoading={isLoading} />

            {/* Mensagem de Erro do Backend */}
            {error && (
              <div className="error-message">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Painel de Resultados */}
            {routeData && <ResultsPanel data={routeData} />}

            {/* Configuração de Tarifas */}
            <TariffSettings onTariffsChange={handleTariffsChange} />
          </div>
        </aside>

        {/* Área do Mapa */}
        <main className="map-container">
          <MapView 
            encodedPolyline={routeData?.encodedPolyline}
            originAddress={routeData?.originAddress}
            destinationAddress={routeData?.destinationAddress}
          />
        </main>
      </div>
    </APIProvider>
  );
}
