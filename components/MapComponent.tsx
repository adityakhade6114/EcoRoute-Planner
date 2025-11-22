import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { Coordinates, RouteData, FuelStop } from '../types';
import { MAP_ICON, STOP_ICON } from '../constants';

interface MapComponentProps {
  routeData: RouteData | null;
  startLocation: Coordinates | null;
  endLocation: Coordinates | null;
}

// Helper component to adjust map bounds when route changes
const MapUpdater: React.FC<{ routeData: RouteData | null }> = ({ routeData }) => {
  const map = useMap();

  useEffect(() => {
    if (routeData && routeData.geometry.length > 0) {
      const bounds = routeData.geometry.map(p => [p.lat, p.lng] as [number, number]);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [routeData, map]);

  return null;
};

const MapComponent: React.FC<MapComponentProps> = ({ routeData, startLocation, endLocation }) => {
  // Default center (USA)
  const defaultCenter: [number, number] = [39.8283, -98.5795];

  return (
    <MapContainer center={defaultCenter} zoom={4} scrollWheelZoom={true} className="h-full w-full rounded-lg shadow-inner">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      <MapUpdater routeData={routeData} />

      {/* Start Marker */}
      {startLocation && (
        <Marker position={[startLocation.lat, startLocation.lng]} icon={MAP_ICON}>
          <Popup>Start Location</Popup>
        </Marker>
      )}

      {/* End Marker */}
      {endLocation && (
        <Marker position={[endLocation.lat, endLocation.lng]} icon={MAP_ICON}>
          <Popup>Destination</Popup>
        </Marker>
      )}

      {/* Route Line */}
      {routeData && (
        <Polyline 
          positions={routeData.geometry.map(p => [p.lat, p.lng])} 
          pathOptions={{ color: '#3b82f6', weight: 5, opacity: 0.7 }} 
        />
      )}

      {/* Fuel Stops */}
      {routeData && routeData.stops.map((stop: FuelStop) => (
        <Marker 
          key={stop.id} 
          position={[stop.coords.lat, stop.coords.lng]} 
          icon={STOP_ICON}
        >
          <Popup>
            <div className="text-sm">
              <p className="font-bold">{stop.locationName}</p>
              <p>Price: ${stop.pricePerGallon.toFixed(2)}/gal</p>
              <p>Fill Cost: ${stop.cost.toFixed(2)}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapComponent;