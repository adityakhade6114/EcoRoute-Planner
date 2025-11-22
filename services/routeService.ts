import { Coordinates, LocationResult, RouteData, FuelStop } from '../types';
import { VEHICLE_RANGE_MILES, VEHICLE_MPG, SAFETY_BUFFER_MILES, MOCK_FUEL_PRICES } from '../constants';

const NOMINATIM_API = 'https://nominatim.openstreetmap.org/search';
const OSRM_API = 'https://router.project-osrm.org/route/v1/driving';

// Helper to calculate distance between two coords (Haversine)
function getDistanceFromLatLonInMiles(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 3958.8; // Radius of the earth in miles
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

// 1. Geocoding
export const geocodeLocation = async (query: string): Promise<LocationResult> => {
  const url = `${NOMINATIM_API}?q=${encodeURIComponent(query)}&format=json&countrycodes=us&limit=1`;
  const response = await fetch(url);
  const data = await response.json();

  if (!data || data.length === 0) {
    throw new Error(`Location not found: ${query}`);
  }

  return {
    name: data[0].display_name,
    coords: {
      lat: parseFloat(data[0].lat),
      lng: parseFloat(data[0].lon),
    },
  };
};

// 2. Routing & Fuel Calculation
export const calculateRoute = async (start: Coordinates, end: Coordinates): Promise<RouteData> => {
  // OSRM expects lng,lat
  const url = `${OSRM_API}/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson`;
  
  const response = await fetch(url);
  const data = await response.json();

  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    throw new Error('Could not calculate route between these locations.');
  }

  const route = data.routes[0];
  const geometryCoords: Coordinates[] = route.geometry.coordinates.map((c: number[]) => ({
    lat: c[1],
    lng: c[0],
  }));

  // OSRM returns distance in meters, duration in seconds
  const totalDistanceMiles = route.distance * 0.000621371;
  const totalDurationMinutes = route.duration / 60;

  // Logic to find fuel stops
  const stops: FuelStop[] = [];
  const effectiveRange = VEHICLE_RANGE_MILES - SAFETY_BUFFER_MILES;
  
  let currentDistance = 0;
  let lastStopDistance = 0;
  let lastStopIndex = 0;

  // Walk the geometry to find points near the effective range limit
  // This is a greedy approximation for the frontend demo
  for (let i = 0; i < geometryCoords.length - 1; i++) {
    const p1 = geometryCoords[i];
    const p2 = geometryCoords[i + 1];
    const segmentDist = getDistanceFromLatLonInMiles(p1.lat, p1.lng, p2.lat, p2.lng);
    
    currentDistance += segmentDist;

    if (currentDistance - lastStopDistance >= effectiveRange) {
      // Time to refuel at current point (p2)
      // In a real app, we would search for gas stations near p2.
      // Here, we assume a station exists at this coordinate on the highway.
      
      // Determine price (mock logic based on random selection from constants for demo variety)
      // Ideally we'd use reverse geocoding to get the State, but that's too many API calls.
      const prices = Object.values(MOCK_FUEL_PRICES);
      const randomPrice = prices[Math.floor(Math.random() * prices.length)];

      const milesTravelledSinceLast = currentDistance - lastStopDistance;
      const gallonsNeeded = milesTravelledSinceLast / VEHICLE_MPG;

      stops.push({
        id: i,
        coords: p2,
        distanceFromStart: parseFloat(currentDistance.toFixed(1)),
        pricePerGallon: randomPrice,
        gallonsNeeded: parseFloat(gallonsNeeded.toFixed(2)),
        cost: parseFloat((gallonsNeeded * randomPrice).toFixed(2)),
        locationName: `Stop #${stops.length + 1} (Mile ${Math.floor(currentDistance)})`
      });

      lastStopDistance = currentDistance;
      lastStopIndex = i;
    }
  }

  // Final Calculation (Total Cost)
  // We also need to account for fuel used from the last stop to the destination, 
  // assuming we want to calculate total TRIP cost, or just cost of fill-ups?
  // The prompt says "total money spent on fuel".
  // This implies total distance / mpg * average_price_of_stops? 
  // Or sum of fill-ups? Let's do sum of fill-ups required to keep moving + final usage.
  
  let totalCost = stops.reduce((acc, stop) => acc + stop.cost, 0);
  
  // Add cost for the final leg
  const remainingDistance = totalDistanceMiles - lastStopDistance;
  if (remainingDistance > 0) {
     // Price for final leg? Use average or default.
     const finalLegGallons = remainingDistance / VEHICLE_MPG;
     totalCost += finalLegGallons * MOCK_FUEL_PRICES['default'];
  }

  return {
    geometry: geometryCoords,
    totalDistanceMiles,
    totalDurationMinutes,
    stops,
    totalFuelCost: totalCost,
  };
};