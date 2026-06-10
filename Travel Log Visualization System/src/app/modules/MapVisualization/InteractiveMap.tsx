import { TravelEntry, Route } from '../../types';
import { useMemo, useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';

interface InteractiveMapProps {
  travels: TravelEntry[];
  onLocationClick?: (travel: TravelEntry) => void;
  showRoutes?: boolean;
}

export function InteractiveMap({ travels, onLocationClick, showRoutes = true }: InteractiveMapProps) {
  const [selectedTravel, setSelectedTravel] = useState<TravelEntry | null>(null);

  const getCoordinates = (lat: number, lng: number): { x: number; y: number } => {
    const x = ((lng + 180) / 360) * 1000;
    const y = ((90 - lat) / 180) * 500;
    return { x, y };
  };

  const visitedLocations = useMemo(() => {
    return travels.map(travel => ({
      ...travel,
      coords: getCoordinates(travel.latitude, travel.longitude)
    }));
  }, [travels]);

  const routes = useMemo<Route[]>(() => {
    if (!showRoutes || travels.length < 2) return [];

    return travels.slice(0, -1).map((travel, index) => {
      const nextTravel = travels[index + 1];
      return {
        id: `route-${index}`,
        from: {
          lat: travel.latitude,
          lng: travel.longitude,
          city: travel.city
        },
        to: {
          lat: nextTravel.latitude,
          lng: nextTravel.longitude,
          city: nextTravel.city
        }
      };
    });
  }, [travels, showRoutes]);

  const handleLocationClick = (travel: TravelEntry) => {
    setSelectedTravel(travel);
    onLocationClick?.(travel);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Interactive Travel Map</h3>
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Visited ({travels.length})</span>
          </div>
          {showRoutes && (
            <div className="flex items-center space-x-2">
              <Navigation className="w-4 h-4 text-blue-500" />
              <span>Routes</span>
            </div>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto bg-gray-50 rounded-lg">
        <svg viewBox="0 0 1000 500" className="w-full h-auto min-h-[500px]">
          {/* Ocean */}
          <rect x="0" y="0" width="1000" height="500" fill="#dbeafe" />

          {/* Continents - Simplified world map */}
          {/* North America */}
          <path d="M 50 100 L 200 80 L 250 150 L 200 200 L 100 220 L 60 180 Z" fill="#86efac" opacity="0.7" />

          {/* South America */}
          <path d="M 180 240 L 220 280 L 200 380 L 150 350 L 160 280 Z" fill="#86efac" opacity="0.7" />

          {/* Europe */}
          <path d="M 450 80 L 550 70 L 560 140 L 480 150 L 450 120 Z" fill="#86efac" opacity="0.7" />

          {/* Africa */}
          <path d="M 480 160 L 550 180 L 530 320 L 480 300 L 460 240 Z" fill="#86efac" opacity="0.7" />

          {/* Asia */}
          <path d="M 570 60 L 750 50 L 800 140 L 780 200 L 650 180 L 580 150 Z" fill="#86efac" opacity="0.7" />

          {/* Australia */}
          <path d="M 750 300 L 850 310 L 860 370 L 780 360 Z" fill="#86efac" opacity="0.7" />

          {/* Routes */}
          {showRoutes && routes.map((route, index) => {
            const fromCoords = getCoordinates(route.from.lat, route.from.lng);
            const toCoords = getCoordinates(route.to.lat, route.to.lng);

            return (
              <g key={route.id}>
                <line
                  x1={fromCoords.x}
                  y1={fromCoords.y}
                  x2={toCoords.x}
                  y2={toCoords.y}
                  stroke="#3b82f6"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  opacity="0.5"
                />
                <path
                  d={`M ${toCoords.x - 5},${toCoords.y - 5} L ${toCoords.x},${toCoords.y} L ${toCoords.x - 5},${toCoords.y + 5}`}
                  stroke="#3b82f6"
                  strokeWidth="2"
                  fill="none"
                  opacity="0.5"
                />
              </g>
            );
          })}

          {/* Location markers */}
          {visitedLocations.map((location, index) => {
            const isSelected = selectedTravel?.id === location.id;

            return (
              <g
                key={location.id}
                onClick={() => handleLocationClick(location)}
                className="cursor-pointer"
              >
                <circle
                  cx={location.coords.x}
                  cy={location.coords.y}
                  r={isSelected ? 12 : 8}
                  fill="#ef4444"
                  stroke="white"
                  strokeWidth={isSelected ? 3 : 2}
                  className="transition-all hover:r-12"
                />
                {isSelected && (
                  <circle
                    cx={location.coords.x}
                    cy={location.coords.y}
                    r="16"
                    fill="#ef4444"
                    opacity="0.3"
                    className="animate-ping"
                    style={{ animationDuration: '2s' }}
                  />
                )}
                <text
                  x={location.coords.x}
                  y={location.coords.y - 15}
                  textAnchor="middle"
                  className="text-xs font-semibold fill-gray-700"
                  style={{ pointerEvents: 'none' }}
                >
                  {location.city}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Location Info */}
      {selectedTravel && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="font-semibold text-lg">{selectedTravel.title}</h4>
              <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                <MapPin className="w-4 h-4" />
                <span>{selectedTravel.city}, {selectedTravel.country}</span>
              </div>
              <p className="text-sm text-gray-700 mt-2">{selectedTravel.description}</p>
            </div>
            <button
              onClick={() => setSelectedTravel(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Map Stats */}
      <div className="mt-4 grid grid-cols-3 gap-4 text-center">
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-2xl font-bold text-blue-600">{travels.length}</p>
          <p className="text-xs text-gray-600">Locations Visited</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-2xl font-bold text-purple-600">
            {new Set(travels.map(t => t.country)).size}
          </p>
          <p className="text-xs text-gray-600">Countries</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-2xl font-bold text-pink-600">{routes.length}</p>
          <p className="text-xs text-gray-600">Routes</p>
        </div>
      </div>
    </div>
  );
}
