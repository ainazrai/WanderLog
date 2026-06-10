import { TravelEntry, Memory } from '../../types';
import { format } from 'date-fns';
import { MapPin, Calendar, Clock, Heart } from 'lucide-react';

interface TravelTimelineProps {
  travels: TravelEntry[];
  onTravelClick?: (travel: TravelEntry) => void;
}

export function TravelTimeline({ travels, onTravelClick }: TravelTimelineProps) {
  const sortedTravels = [...travels].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );

  const groupByYear = (travels: TravelEntry[]) => {
    return travels.reduce((acc, travel) => {
      const year = new Date(travel.startDate).getFullYear();
      if (!acc[year]) {
        acc[year] = [];
      }
      acc[year].push(travel);
      return acc;
    }, {} as Record<number, TravelEntry[]>);
  };

  const travelsByYear = groupByYear(sortedTravels);
  const years = Object.keys(travelsByYear).sort((a, b) => parseInt(b) - parseInt(a));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-xl">Travel Timeline</h3>
        <div className="text-sm text-gray-600">
          {sortedTravels.length} trips across {years.length} years
        </div>
      </div>

      {years.map(year => (
        <div key={year} className="space-y-6">
          {/* Year Header */}
          <div className="flex items-center space-x-4">
            <div className="bg-blue-500 text-white px-4 py-2 rounded-full font-bold">
              {year}
            </div>
            <div className="flex-1 h-0.5 bg-gray-200"></div>
            <div className="text-sm text-gray-600">
              {travelsByYear[parseInt(year)].length} trips
            </div>
          </div>

          {/* Timeline Items */}
          <div className="relative pl-8">
            {/* Timeline line */}
            <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-gray-200"></div>

            <div className="space-y-6">
              {travelsByYear[parseInt(year)].map((travel, index) => (
                <div key={travel.id} className="relative">
                  {/* Timeline dot */}
                  <div className="absolute -left-6 top-3 w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-md"></div>

                  {/* Content card */}
                  <div
                    className="bg-white rounded-lg shadow-md p-5 hover:shadow-lg transition-shadow cursor-pointer ml-4"
                    onClick={() => onTravelClick?.(travel)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg mb-2">{travel.title}</h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4" />
                            <span>{travel.city}, {travel.country}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {format(new Date(travel.startDate), 'MMM d')} - {' '}
                              {format(new Date(travel.endDate), 'MMM d, yyyy')}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4" />
                            <span>{travel.duration} days</span>
                          </div>
                          {travel.rating && (
                            <div className="flex items-center space-x-2">
                              <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                              <span>{travel.rating}/5</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-700 text-sm mb-3 line-clamp-2">
                      {travel.description}
                    </p>

                    {travel.highlights && travel.highlights.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-gray-600 mb-1">Highlights:</p>
                        <ul className="text-sm text-gray-700 space-y-1">
                          {travel.highlights.slice(0, 3).map((highlight, i) => (
                            <li key={i} className="flex items-start space-x-2">
                              <span className="text-blue-500 mt-1">•</span>
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {travel.tags && travel.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {travel.tags.map((tag, tagIndex) => (
                          <span
                            key={tagIndex}
                            className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      {sortedTravels.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No travel memories yet. Start adding your adventures!</p>
        </div>
      )}
    </div>
  );
}
