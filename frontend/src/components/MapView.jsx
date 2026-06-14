import { useEffect, useRef, useCallback } from 'react';
import { Map, useMap, useApiIsLoaded } from '@vis.gl/react-google-maps';

// ============================================================
// FUNÇÃO: Decodificar Encoded Polyline
// ============================================================
// O Google Directions API retorna a rota como uma string codificada.
// Este algoritmo transforma essa string em um array de coordenadas {lat, lng}.
//
// Documentação: https://developers.google.com/maps/documentation/utilities/polylinealgorithm
//
// Exemplo:
//   decodePolyline("_p~iF~ps|U") → [{lat: 38.5, lng: -120.2}]
function decodePolyline(encoded) {
  const points = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    // Decodifica latitude
    let shift = 0;
    let result = 0;
    let byte;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lat += (result & 1) ? ~(result >> 1) : (result >> 1);

    // Decodifica longitude
    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lng += (result & 1) ? ~(result >> 1) : (result >> 1);

    // Divide por 1e5 para converter de inteiro para graus decimais
    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }

  return points;
}

// ============================================================
// COMPONENTE: MapView
// ============================================================
// Props:
//   - encodedPolyline: string codificada da rota (vem do backend)
//   - originAddress: nome do endereço de origem (para tooltip do marker)
//   - destinationAddress: nome do endereço de destino
//
// Quando recebe uma polyline:
//   1. Decodifica para array de coordenadas
//   2. Desenha a linha da rota no mapa
//   3. Adiciona markers de origem (verde) e destino (vermelho)
//   4. Ajusta o zoom para mostrar a rota inteira

function MapContent({ encodedPolyline, originAddress, destinationAddress }) {
  // useMap() dá acesso direto ao objeto google.maps.Map
  const map = useMap();

  // Refs para guardar referências aos objetos do Google Maps
  // (precisamos limpá-los quando a rota mudar)
  const polylineRef = useRef(null);
  const markersRef = useRef([]);

  // Função que limpa rota e markers anteriores do mapa
  const clearRoute = useCallback(() => {
    // Remove a polyline anterior
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }
    // Remove todos os markers anteriores
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];
  }, []);

  // Efeito que roda quando a polyline muda (nova rota calculada)
  useEffect(() => {
    if (!map || !encodedPolyline) return;

    // 1. Limpar rota anterior
    clearRoute();

    // 2. Decodificar a polyline
    const path = decodePolyline(encodedPolyline);
    if (path.length === 0) return;

    // 3. Desenhar a linha da rota
    polylineRef.current = new google.maps.Polyline({
      path: path,
      geodesic: true,                    // segue a curvatura da Terra
      strokeColor: '#6366f1',            // cor indigo (nossa cor accent)
      strokeOpacity: 0.9,
      strokeWeight: 5,                   // largura da linha
      map: map,
    });

    // 4. Adicionar marker de ORIGEM (primeiro ponto)
    const originMarker = new google.maps.Marker({
      position: path[0],
      map: map,
      title: originAddress || 'Origem',
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: '#10b981',            // verde
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3,
      },
    });

    // 5. Adicionar marker de DESTINO (último ponto)
    const destinationMarker = new google.maps.Marker({
      position: path[path.length - 1],
      map: map,
      title: destinationAddress || 'Destino',
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: '#ef4444',            // vermelho
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3,
      },
    });

    markersRef.current = [originMarker, destinationMarker];

    // 6. Ajustar o zoom para mostrar a rota inteira
    //    fitBounds calcula o retângulo que engloba todos os pontos
    //    e ajusta o zoom automaticamente
    const bounds = new google.maps.LatLngBounds();
    path.forEach(point => bounds.extend(point));
    map.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });

    // Cleanup: limpar quando o componente desmontar
    return () => clearRoute();
  }, [map, encodedPolyline, originAddress, destinationAddress, clearRoute]);

  return null; // Este componente não renderiza HTML — só manipula o mapa
}

// ============================================================
// COMPONENTE PRINCIPAL: MapView
// ============================================================
export default function MapView({ encodedPolyline, originAddress, destinationAddress }) {
  const isLoaded = useApiIsLoaded();

  return (
    <div className="map-container">
      <Map
        // Centro inicial: Brasil (São Paulo)
        defaultCenter={{ lat: -14.235, lng: -51.9253 }}
        defaultZoom={4}
        // ID do mapa (necessário para estilos customizados, pode ser qualquer string)
        mapId="route-calculator-map"
        // Desabilita controles desnecessários para interface limpa
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl={false}
        // Estilo do container do mapa
        style={{ width: '100%', height: '100%' }}
        // Estilo escuro do mapa para combinar com nosso dark mode
        colorScheme="DARK"
      >
        {/* MapContent manipula a polyline e markers dentro do contexto do Map */}
        {isLoaded && (
          <MapContent
            encodedPolyline={encodedPolyline}
            originAddress={originAddress}
            destinationAddress={destinationAddress}
          />
        )}
      </Map>
    </div>
  );
}
