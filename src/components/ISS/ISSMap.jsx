import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useTheme } from '../../context/ThemeContext';

// Custom ISS icon
const issIcon = new L.DivIcon({
  className: 'iss-marker',
  html: `<div style="
    font-size: 32px;
    filter: drop-shadow(0 0 8px rgba(99, 102, 241, 0.8));
  ">🛰️</div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

// Component to handle map center updates smoothly
function MapUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      try {
        map.setView([position.latitude, position.longitude], map.getZoom(), {
          animate: true,
          duration: 1,
        });
      } catch (e) {
        // Ignore leaflet internal errors during animation
      }
    }
  }, [position, map]);

  return null;
}

export default function ISSMap({ position, positions }) {
  const { theme } = useTheme();

  const tileUrl = theme === 'dark'
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  const trajectoryPoints = useMemo(
    () => positions.map(p => [p.latitude, p.longitude]),
    [positions]
  );

  const center = position ? [position.latitude, position.longitude] : [0, 0];

  return (
    <div className="w-full h-[350px] sm:h-[450px] rounded-2xl overflow-hidden border border-dark-border dark:border-dark-border light:border-light-border">
      <MapContainer
        center={center}
        zoom={3}
        className="w-full h-full"
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url={tileUrl}
        />

        {position && (
          <>
            <MapUpdater position={position} />

            <Marker
              position={[position.latitude, position.longitude]}
              icon={issIcon}
            >
              <Popup>
                <div className="text-sm font-medium">
                  <p className="font-bold text-indigo-600">🛰️ ISS Position</p>
                  <p>Lat: {position.latitude.toFixed(4)}</p>
                  <p>Lng: {position.longitude.toFixed(4)}</p>
                </div>
              </Popup>
              <Tooltip direction="top" offset={[0, -20]} permanent={false}>
                ISS: {position.latitude.toFixed(2)}°, {position.longitude.toFixed(2)}°
              </Tooltip>
            </Marker>

            {trajectoryPoints.length > 1 && (
              <Polyline
                positions={trajectoryPoints}
                pathOptions={{
                  color: '#6366f1',
                  weight: 3,
                  opacity: 0.7,
                  dashArray: '8, 8',
                }}
              />
            )}
          </>
        )}
      </MapContainer>
    </div>
  );
}
