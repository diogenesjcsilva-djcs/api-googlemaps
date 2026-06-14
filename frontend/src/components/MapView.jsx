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

const UBER_DARK_STYLE = [
  {
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#181818" // Fundo cinza bem escuro
      }
    ]
  },
  {
    "elementType": "labels.icon",
    "stylers": [
      {
        "visibility": "off" // Esconde ícones de comércio, hospitais, etc.
      }
    ]
  },
  {
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#757575"
      }
    ]
  },
  {
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#181818"
      }
    ]
  },
  {
    "featureType": "administrative",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#2c2c2c"
      }
    ]
  },
  {
    "featureType": "poi",
    "stylers": [
      {
        "visibility": "off" // Esconde nomes de pontos de interesse
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "geometry.fill",
    "stylers": [
      {
        "color": "#262626" // Ruas normais
      }
    ]
  },
  {
    "featureType": "road.highway",
    "elementType": "geometry.fill",
    "stylers": [
      {
        "color": "#333333" // Rodovias um pouco mais claras
      }
    ]
  },
  {
    "featureType": "road.highway",
    "elementType": "geometry.stroke",
    "stylers": [
      {
        "color": "#181818"
      }
    ]
  },
  {
    "featureType": "water",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#0d1117" // Água escura/azulada
      }
    ]
  }
];

function MapContent({ encodedPolyline, originAddress, destinationAddress }) {
  const map = useMap();

  // Guardamos referências para podermos limpar as linhas e marcadores antigos
  const borderPolylineRef = useRef(null);
  const corePolylineRef = useRef(null);
  const markersRef = useRef([]);

  const clearRoute = useCallback(() => {
    if (borderPolylineRef.current) {
      borderPolylineRef.current.setMap(null);
      borderPolylineRef.current = null;
    }
    if (corePolylineRef.current) {
      corePolylineRef.current.setMap(null);
      corePolylineRef.current = null;
    }
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];
  }, []);

  useEffect(() => {
    if (!map || !encodedPolyline) return;

    clearRoute();

    const path = decodePolyline(encodedPolyline);
    if (path.length === 0) return;

    // 1. Linha da Rota (Efeito Uber: Borda preta grossa + Linha central neon azul)
    borderPolylineRef.current = new google.maps.Polyline({
      path: path,
      geodesic: true,
      strokeColor: '#000000',
      strokeOpacity: 0.6,
      strokeWeight: 7, // Borda externa
      map: map,
    });

    corePolylineRef.current = new google.maps.Polyline({
      path: path,
      geodesic: true,
      strokeColor: '#00e5ff', // Neon Cyan / Azul Uber
      strokeOpacity: 1.0,
      strokeWeight: 3.5, // Rota centralizada
      map: map,
    });

    // 2. Marcador de ORIGEM (Estilo Uber: Círculo verde moderno e discreto)
    const originMarker = new google.maps.Marker({
      position: path[0],
      map: map,
      title: originAddress || 'Origem',
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 6,
        fillColor: '#10b981', // Verde esmeralda
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2.5,
      },
    });

    // 3. Marcador de DESTINO (Estilo Uber: Quadrado preto clássico com borda branca)
    const destinationMarker = new google.maps.Marker({
      position: path[path.length - 1],
      map: map,
      title: destinationAddress || 'Destino',
      icon: {
        path: 'M -4,-4 L 4,-4 L 4,4 L -4,4 Z', // Caminho SVG de um quadrado
        fillColor: '#000000', // Preto sólido
        fillOpacity: 1,
        strokeColor: '#ffffff', // Borda branca de destaque
        strokeWeight: 2,
        scale: 1.5,
      },
    });

    markersRef.current = [originMarker, destinationMarker];

    // Ajusta o enquadramento da câmera
    const bounds = new google.maps.LatLngBounds();
    path.forEach(point => bounds.extend(point));
    map.fitBounds(bounds, { top: 70, right: 70, bottom: 70, left: 70 });

    return () => clearRoute();
  }, [map, encodedPolyline, originAddress, destinationAddress, clearRoute]);

  return null;
}

export default function MapView({ encodedPolyline, originAddress, destinationAddress }) {
  const isLoaded = useApiIsLoaded();

  return (
    <div className="map-container">
      <Map
        // Centro inicial padrão: São Paulo (região específica)
        defaultCenter={{ lat: -23.55052, lng: -46.633308 }}
        defaultZoom={13} // Zoom aproximado na cidade
        
        // Estilo escuro do mapa estilo Uber
        options={{
          styles: UBER_DARK_STYLE,
          disableDefaultUI: true, // Remove botões nativos poluídos
          zoomControl: true, // Mantém controle de zoom sutil
        }}
        
        style={{ width: '100%', height: '100%' }}
      >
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
