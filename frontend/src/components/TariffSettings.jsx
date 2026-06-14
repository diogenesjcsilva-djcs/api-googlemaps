import { useState, useEffect } from 'react';
import { getTariffs, updateTariffs } from '../services/api';

export default function TariffSettings({ onTariffsChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [baseFare, setBaseFare] = useState('5.00');
  const [perKm, setPerKm] = useState('1.50');
  const [perMinute, setPerMinute] = useState('0.30');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success'|'error', text: string }

  // Busca as tarifas do backend ao carregar
  useEffect(() => {
    async function loadTariffs() {
      const response = await getTariffs();
      if (response.success && response.data) {
        // Suporte a camelCase e PascalCase
        const bf = response.data.baseFare !== undefined ? response.data.baseFare : response.data.BaseFare;
        const pk = response.data.perKm !== undefined ? response.data.perKm : response.data.PerKm;
        const pm = response.data.perMinute !== undefined ? response.data.perMinute : response.data.PerMinute;

        setBaseFare(Number(bf).toFixed(2));
        setPerKm(Number(pk).toFixed(2));
        setPerMinute(Number(pm).toFixed(2));
      }
    }
    loadTariffs();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    const payload = {
      baseFare: parseFloat(baseFare),
      perKm: parseFloat(perKm),
      perMinute: parseFloat(perMinute),
    };

    if (isNaN(payload.baseFare) || isNaN(payload.perKm) || isNaN(payload.perMinute)) {
      setMessage({ type: 'error', text: 'Por favor, insira valores válidos.' });
      setIsLoading(false);
      return;
    }

    if (payload.baseFare < 0 || payload.perKm < 0 || payload.perMinute < 0) {
      setMessage({ type: 'error', text: 'Os valores não podem ser negativos.' });
      setIsLoading(false);
      return;
    }

    const response = await updateTariffs(payload);
    setIsLoading(false);

    if (response.success) {
      setMessage({ type: 'success', text: 'Tarifas atualizadas com sucesso!' });
      // Se houver uma rota calculada, avisa o pai para recalcular
      if (onTariffsChange) {
        onTariffsChange();
      }
      // Limpa mensagem de sucesso depois de 3 segundos
      setTimeout(() => setMessage(null), 3000);
    } else {
      setMessage({ type: 'error', text: response.error });
    }
  };

  return (
    <div className="accordion">
      <button
        type="button"
        className="accordion-header"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span>⚙️ Configuração de Tarifas</span>
        <span className={`accordion-icon ${isOpen ? 'open' : ''}`}>▼</span>
      </button>

      <div className={`accordion-body ${isOpen ? 'open' : ''}`}>
        <form onSubmit={handleSave} className="accordion-content">
          {/* Tarifa Base */}
          <div className="tariff-input-row">
            <label htmlFor="base-fare-input">Tarifa Base (R$):</label>
            <input
              id="base-fare-input"
              type="number"
              step="0.01"
              min="0"
              value={baseFare}
              onChange={(e) => setBaseFare(e.target.value)}
              required
            />
          </div>

          {/* Valor por Km */}
          <div className="tariff-input-row">
            <label htmlFor="per-km-input">Valor por Km (R$):</label>
            <input
              id="per-km-input"
              type="number"
              step="0.01"
              min="0"
              value={perKm}
              onChange={(e) => setPerKm(e.target.value)}
              required
            />
          </div>

          {/* Valor por Minuto */}
          <div className="tariff-input-row">
            <label htmlFor="per-minute-input">Valor por Minuto (R$):</label>
            <input
              id="per-minute-input"
              type="number"
              step="0.01"
              min="0"
              value={perMinute}
              onChange={(e) => setPerMinute(e.target.value)}
              required
            />
          </div>

          {/* Mensagem de Feedback */}
          {message && (
            <div
              className={message.type === 'error' ? 'error-message' : ''}
              style={{
                fontSize: '0.85rem',
                color: message.type === 'error' ? 'var(--error)' : 'var(--success)',
                marginTop: 'var(--space-xs)',
                textAlign: 'center'
              }}
            >
              {message.type === 'success' ? '✓ ' : '⚠️ '}
              {message.text}
            </div>
          )}

          {/* Botão de Salvar */}
          <button
            type="submit"
            className="btn-primary"
            disabled={isLoading}
            style={{ minHeight: '38px', padding: 'var(--space-sm) var(--space-md)' }}
          >
            {isLoading ? <div className="spinner" /> : 'Salvar Tarifas'}
          </button>
        </form>
      </div>
    </div>
  );
}
