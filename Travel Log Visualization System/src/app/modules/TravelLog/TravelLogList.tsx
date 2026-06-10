import { TravelEntry } from '../../types';
import { format } from 'date-fns';
import { MapPin, Calendar, Edit, Trash2, DollarSign, Star } from 'lucide-react';

interface TravelLogListProps {
  travels: TravelEntry[];
  onEdit: (travel: TravelEntry) => void;
  onDelete: (id: string) => void;
  onView: (travel: TravelEntry) => void;
}

export function TravelLogList({ travels, onEdit, onDelete, onView }: TravelLogListProps) {
  const sortedTravels = [...travels].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );

  return (
    <div className="space-y-4">
      {sortedTravels.map((travel) => (
        <div
          key={travel.id}
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1" onClick={() => onView(travel)}>
              <h3 className="text-xl font-semibold mb-2 cursor-pointer hover:text-blue-600">
                {travel.title}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                <div className="flex items-center space-x-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{travel.city}, {travel.country}</span>
                </div>

                <div className="flex items-center space-x-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {format(new Date(travel.startDate), 'MMM d, yyyy')} - {' '}
                    {format(new Date(travel.endDate), 'MMM d, yyyy')}
                  </span>
                </div>

                {travel.budget && (
                  <div className="flex items-center space-x-2 text-gray-600">
                    <DollarSign className="w-4 h-4" />
                    <span>{travel.budget} {travel.currency || 'USD'}</span>
                  </div>
                )}

                {travel.rating && (
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>{travel.rating}/5</span>
                  </div>
                )}
              </div>

              <p className="text-gray-700 mb-3">{travel.description}</p>

              {travel.tags && travel.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {travel.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex space-x-2 ml-4">
              <button
                onClick={() => onEdit(travel)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Edit"
              >
                <Edit className="w-5 h-5" />
              </button>
              <button
                onClick={() => onDelete(travel.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
