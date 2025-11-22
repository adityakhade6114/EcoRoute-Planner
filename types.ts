export interface Coordinates {
  lat: number;
  lng: number;
}

export interface LocationResult {
  name: string;
  coords: Coordinates;
}

export interface FuelStop {
  id: number;
  coords: Coordinates;
  distanceFromStart: number;
  pricePerGallon: number;
  gallonsNeeded: number;
  cost: number;
  locationName: string;
}

export interface RouteData {
  geometry: Coordinates[];
  totalDistanceMiles: number;
  totalDurationMinutes: number;
  stops: FuelStop[];
  totalFuelCost: number;
  summary?: string;
}

export enum SearchStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}