export default function ResultsPanel({ data }) {
  if (!data) return null;

  // Suporte a camelCase (padrão ASP.NET Core JSON) e PascalCase (segurança)
  const originAddress = data.originAddress || data.OriginAddress;
  const destinationAddress = data.destinationAddress || data.DestinationAddress;
  const distanceKm = data.distanceKm !== undefined ? data.distanceKm : data.DistanceKm;
  const durationText = data.durationText || data.DurationText;
  const estimatedArrival = data.estimatedArrival || data.EstimatedArrival;
  const estimatedCost = data.estimatedCost !== undefined ? data.estimatedCost : data.EstimatedCost;
  const costBreakdown = data.costBreakdown || data.CostBreakdown;

  // Formata o custo como moeda (BRL)
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="glass-card fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      <h3 className="section-title" style={{ marginBottom: 0 }}>Dados do Trajeto</h3>

      {/* Endereços Formatados */}
      <div className="address-display">
        <span>
          <strong>De: </strong> {originAddress}
        </span>
        <span>
          <strong>Para: </strong> {destinationAddress}
        </span>
      </div>

      {/* Grid de Resultados */}
      <div className="results-grid">
        {/* Distância */}
        <div className="result-item">
          <span className="result-icon">📏</span>
          <span className="result-value">{distanceKm} km</span>
          <span className="result-label">Distância</span>
        </div>

        {/* Duração */}
        <div className="result-item">
          <span className="result-icon">⏱️</span>
          <span className="result-value">{durationText}</span>
          <span className="result-label">Tempo</span>
        </div>

        {/* Chegada Estimada */}
        <div className="result-item">
          <span className="result-icon">🕐</span>
          <span className="result-value">{estimatedArrival}</span>
          <span className="result-label">Chegada Estimada</span>
        </div>

        {/* Custo Estimado */}
        <div className="result-item highlight">
          <span className="result-icon">💰</span>
          <span className="result-value">{formatCurrency(estimatedCost)}</span>
          <span className="result-label">Custo Estimado</span>
        </div>

        {/* Breakdown do Custo */}
        {costBreakdown && (
          <div className="cost-breakdown">
            <strong>Fórmula do Custo:</strong><br />
            {costBreakdown}
          </div>
        )}
      </div>
    </div>
  );
}
