import { useEffect, useRef, useState } from 'react';
import { getAutocompleteSuggestions } from '../services/api';

export default function RouteForm({ onSubmit, isLoading }) {
  const [origin, setOrigin] = useState('');
  const [originInput, setOriginInput] = useState('');
  const [originSuggestions, setOriginSuggestions] = useState([]);
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);

  const [destination, setDestination] = useState('');
  const [destinationInput, setDestinationInput] = useState('');
  const [destinationSuggestions, setDestinationSuggestions] = useState([]);
  const [showDestinationDropdown, setShowDestinationDropdown] = useState(false);

  const [travelMode, setTravelMode] = useState('driving'); // driving, transit, walking, bicycling

  const originContainerRef = useRef(null);
  const destinationContainerRef = useRef(null);

  // Debounce para autocomplete de ORIGEM
  useEffect(() => {
    if (originInput === origin || originInput.trim().length < 3) {
      setOriginSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      const result = await getAutocompleteSuggestions(originInput);
      if (result.success) {
        setOriginSuggestions(result.data);
        setShowOriginDropdown(result.data.length > 0);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [originInput, origin]);

  // Debounce para autocomplete de DESTINO
  useEffect(() => {
    if (destinationInput === destination || destinationInput.trim().length < 3) {
      setDestinationSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      const result = await getAutocompleteSuggestions(destinationInput);
      if (result.success) {
        setDestinationSuggestions(result.data);
        setShowDestinationDropdown(result.data.length > 0);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [destinationInput, destination]);

  // Efeito para fechar os dropdowns ao clicar fora dos campos
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (originContainerRef.current && !originContainerRef.current.contains(e.target)) {
        setShowOriginDropdown(false);
      }
      if (destinationContainerRef.current && !destinationContainerRef.current.contains(e.target)) {
        setShowDestinationDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSwap = (e) => {
    e.preventDefault();
    const tempInput = originInput;
    const tempValue = origin;

    setOriginInput(destinationInput);
    setOrigin(destination);

    setDestinationInput(tempInput);
    setDestination(tempValue);

    setShowOriginDropdown(false);
    setShowDestinationDropdown(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Usa o texto digitado atual como valor de fallback se o usuário não clicar explicitamente em uma sugestão
    const finalOrigin = origin || originInput;
    const finalDestination = destination || destinationInput;

    if (!finalOrigin.trim() || !finalDestination.trim()) return;

    onSubmit({
      origin: finalOrigin,
      destination: finalDestination,
      travelMode
    });
  };

  const travelModes = [
    { mode: 'driving', icon: '🚗', label: 'Carro' },
    { mode: 'transit', icon: '🚌', label: 'Trânsito' },
    { mode: 'walking', icon: '🚶', label: 'Pedestre' },
    { mode: 'bicycling', icon: '🚲', label: 'Ciclista' }
  ];

  return (
    <form onSubmit={handleSubmit} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      {/* Campo Origem */}
      <div className="input-group" ref={originContainerRef}>
        <label className="input-label" htmlFor="origin-input">
          🟢 Origem
        </label>
        <div className="autocomplete-container">
          <input
            id="origin-input"
            type="text"
            className="input-field"
            placeholder="Digite o endereço de partida..."
            value={originInput}
            onChange={(e) => {
              setOriginInput(e.target.value);
              if (e.target.value === '') {
                setOrigin('');
              }
            }}
            onFocus={() => {
              if (originSuggestions.length > 0) setShowOriginDropdown(true);
            }}
            required
            autoComplete="off"
          />

          {showOriginDropdown && originSuggestions.length > 0 && (
            <div className="autocomplete-dropdown">
              {originSuggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="autocomplete-item"
                  onClick={() => {
                    setOrigin(suggestion);
                    setOriginInput(suggestion);
                    setShowOriginDropdown(false);
                  }}
                >
                  {suggestion}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Botão de Troca */}
      <button
        type="button"
        className="swap-button"
        onClick={handleSwap}
        title="Trocar origem e destino"
        aria-label="Trocar origem e destino"
      >
        🔄
      </button>

      {/* Campo Destino */}
      <div className="input-group" ref={destinationContainerRef}>
        <label className="input-label" htmlFor="destination-input">
          🔴 Destino
        </label>
        <div className="autocomplete-container">
          <input
            id="destination-input"
            type="text"
            className="input-field"
            placeholder="Digite o endereço de destino..."
            value={destinationInput}
            onChange={(e) => {
              setDestinationInput(e.target.value);
              if (e.target.value === '') {
                setDestination('');
              }
            }}
            onFocus={() => {
              if (destinationSuggestions.length > 0) setShowDestinationDropdown(true);
            }}
            required
            autoComplete="off"
          />

          {showDestinationDropdown && destinationSuggestions.length > 0 && (
            <div className="autocomplete-dropdown">
              {destinationSuggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="autocomplete-item"
                  onClick={() => {
                    setDestination(suggestion);
                    setDestinationInput(suggestion);
                    setShowDestinationDropdown(false);
                  }}
                >
                  {suggestion}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modos de Viagem */}
      <div className="input-group">
        <span className="input-label">Modo de Transporte</span>
        <div className="travel-modes">
          {travelModes.map((item) => (
            <button
              key={item.mode}
              type="button"
              className={`travel-mode-btn ${travelMode === item.mode ? 'active' : ''}`}
              onClick={() => setTravelMode(item.mode)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Botão Calcular */}
      <button
        type="submit"
        className="btn-primary"
        disabled={isLoading || !originInput.trim() || !destinationInput.trim()}
      >
        {isLoading ? (
          <>
            <div className="spinner" />
            <span>Calculando...</span>
          </>
        ) : (
          <span>Calcular Rota</span>
        )}
      </button>
    </form>
  );
}
