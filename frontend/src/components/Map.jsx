import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Badge } from './ui/Badge';
import { useEffect } from 'react';

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom colored markers based on severity
const getMarkerIcon = (severity) => {
  const colorMap = {
    critical: 'red',
    high: 'red',
    medium: 'orange',
    low: 'green'
  };
  const color = colorMap[severity?.toLowerCase()] || 'blue';
  
  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
};

function LocationMarker({ position, setPosition }) {
  const map = useMapEvents({
    click(e) {
      if (setPosition) {
        setPosition(e.latlng);
      }
    },
    locationfound(e) {
      if (setPosition && !position) {
        setPosition(e.latlng);
        map.flyTo(e.latlng, map.getZoom());
      }
    },
  });

  useEffect(() => {
    map.locate();
  }, [map]);

  return position === null ? null : (
    <Marker position={position} />
  );
}

export function Map({ issues = [], center = [18.5204, 73.8567], zoom = 12, onMarkerClick, readOnly = true, position, setPosition }) {
  return (
    <MapContainer 
      center={position ? [position.lat, position.lng] : center} 
      zoom={zoom} 
      className="w-full h-full z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {!readOnly && (
        <LocationMarker position={position} setPosition={setPosition} />
      )}

      {readOnly && issues.map(issue => (
        <Marker 
          key={issue.id} 
          position={[issue.location_lat, issue.location_lng]}
          icon={getMarkerIcon(issue.severity)}
          eventHandlers={{
            click: () => onMarkerClick && onMarkerClick(issue.id)
          }}
        >
          <Popup>
            <div className="p-1">
              <p className="font-bold text-sm mb-1">{issue.title}</p>
              <Badge variant={issue.status}>{issue.status}</Badge>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
