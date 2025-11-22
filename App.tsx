import React, { useState } from 'react';
import { SearchStatus, RouteData, Coordinates } from './types';
import { geocodeLocation, calculateRoute } from './services/routeService';
import { generateTripSummary } from './services/geminiService';
import MapComponent from './components/MapComponent';
import { VEHICLE_RANGE_MILES, VEHICLE_MPG } from './constants';
import { BanknotesIcon, TruckIcon, MapPinIcon } from '@heroicons/react/24/solid';

const App: React.FC = () => {
  const [startInput, setStartInput] = useState('');
  const [endInput, setEndInput] = useState('');
  const [status, setStatus] = useState<SearchStatus>(SearchStatus.IDLE);
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [startCoords, setStartCoords] = useState<Coordinates | null>(null);
  const [endCoords, setEndCoords] = useState<Coordinates | null>(null);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startInput || !endInput) return;

    setStatus(SearchStatus.LOADING);
    setErrorMsg(null);
    setRouteData(null);

    try {
      // 1. Geocode Locations
      const startLoc = await geocodeLocation(startInput);
      const endLoc = await geocodeLocation(endInput);

      setStartCoords(startLoc.coords);
      setEndCoords(endLoc.coords);

      // 2. Calculate Route & Costs
      const calculatedRoute = await calculateRoute(startLoc.coords, endLoc.coords);
      
      // 3. Get AI Summary
      let aiSummary = '';
      try {
         aiSummary = await generateTripSummary(startLoc.name, endLoc.name, calculatedRoute);
      } catch (err) {
         console.warn("AI Summary failed", err);
      }
      
      setRouteData({
        ...calculatedRoute,
        summary: aiSummary
      });
      
      setStatus(SearchStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred.");
      setStatus(SearchStatus.ERROR);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm z-10 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <TruckIcon className="h-8 w-8 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-800">EcoRoute Planner</h1>
        </div>
        <div className="text-xs text-gray-500 hidden md:block">
          Vehicle Spec: {VEHICLE_RANGE_MILES}mi Range | {VEHICLE_MPG} MPG
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 flex-col md:flex-row h-full overflow-hidden">
        
        {/* Sidebar / Controls */}
        <div className="w-full md:w-96 bg-white border-r border-gray-200 flex flex-col z-20 shadow-lg md:shadow-none overflow-y-auto">
          <div className="p-6 space-y-6">
            
            <form onSubmit={handleCalculate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Location</label>
                <div className="relative">
                  <input
                    type="text"
                    value={startInput}
                    onChange={(e) => setStartInput(e.target.value)}
                    placeholder="e.g., New York, NY"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  />
                  <MapPinIcon className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
                <div className="relative">
                  <input
                    type="text"
                    value={endInput}
                    onChange={(e) => setEndInput(e.target.value)}
                    placeholder="e.g., Los Angeles, CA"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  />
                  <MapPinIcon className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
                </div>
              </div>

              <button
                type="submit"
                disabled={status === SearchStatus.LOADING}
                className={`w-full flex items-center justify-center py-2 px-4 rounded-lg text-white font-semibold transition ${
                  status === SearchStatus.LOADING 
                    ? 'bg-blue-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'
                }`}
              >
                {status === SearchStatus.LOADING ? (
                  <span className="flex items-center space-x-2">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Calculating Route...</span>
                  </span>
                ) : (
                  'Plan Route'
                )}
              </button>
            </form>

            {errorMsg && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <div className="flex">
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{errorMsg}</p>
                  </div>
                </div>
              </div>
            )}

            {routeData && (
              <div className="space-y-6 animate-fade-in">
                {/* Trip Summary Card */}
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                   <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wider mb-2">Trip Overview</h3>
                   <p className="text-blue-800 text-sm italic mb-3">
                     {routeData.summary || "Trip calculated."}
                   </p>
                   <div className="grid grid-cols-2 gap-4 mt-2">
                      <div className="bg-white p-3 rounded-lg shadow-sm">
                        <p className="text-xs text-gray-500">Total Distance</p>
                        <p className="text-lg font-bold text-gray-900">{Math.round(routeData.totalDistanceMiles).toLocaleString()} mi</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg shadow-sm">
                        <p className="text-xs text-gray-500">Est. Fuel Cost</p>
                        <p className="text-lg font-bold text-green-600">${Math.round(routeData.totalFuelCost).toLocaleString()}</p>
                      </div>
                   </div>
                </div>

                {/* Stops List */}
                <div>
                  <h3 className="text-gray-800 font-bold mb-3 flex items-center">
                    <BanknotesIcon className="h-5 w-5 mr-2 text-green-600" />
                    Recommended Fuel Stops
                  </h3>
                  <div className="relative border-l-2 border-gray-200 ml-3 space-y-6">
                    {routeData.stops.length === 0 ? (
                      <p className="text-sm text-gray-500 pl-4">No stops needed! You can make it on one tank.</p>
                    ) : (
                      routeData.stops.map((stop) => (
                        <div key={stop.id} className="relative pl-6">
                          <span className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-red-500 border-2 border-white shadow-sm"></span>
                          <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <p className="text-sm font-semibold text-gray-800">{stop.locationName}</p>
                            <div className="flex justify-between mt-1 text-xs text-gray-500">
                              <span>{stop.gallonsNeeded} gal @ ${stop.pricePerGallon.toFixed(2)}/gal</span>
                              <span className="font-bold text-green-600">${stop.cost.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                    {/* Final Destination Node */}
                     <div className="relative pl-6 pb-2">
                          <span className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-blue-600 border-2 border-white shadow-sm"></span>
                          <p className="text-sm font-semibold text-gray-800">Destination Arrived</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 relative bg-gray-200">
          <MapComponent 
            routeData={routeData} 
            startLocation={startCoords} 
            endLocation={endCoords} 
          />
        </div>
      </div>
    </div>
  );
};

export default App;