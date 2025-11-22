// Vehicle Configuration
export const VEHICLE_RANGE_MILES = 500;
export const VEHICLE_MPG = 10;
export const SAFETY_BUFFER_MILES = 50; // Refuel when range hits this buffer (effectively refuel every 450 miles)

// Mock Fuel Prices (Average per gallon by region/state simplified)
export const MOCK_FUEL_PRICES: Record<string, number> = {
  "default": 3.45,
  "CA": 5.10,
  "TX": 2.95,
  "NY": 3.65,
  "FL": 3.30,
  "WA": 4.80,
  "NV": 4.20,
  "AZ": 3.80,
  "IL": 3.95,
  "PA": 3.85,
  "GA": 3.15,
};

// Leaflet Icon Config
import L from 'leaflet';

export const MAP_ICON = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export const STOP_ICON = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});