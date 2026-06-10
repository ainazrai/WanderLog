import { JournalEntry } from '../../types';
import { format } from 'date-fns';
import { BookOpen, MapPin, Cloud, Heart, Edit, Trash2, Lock } from 'lucide-react';

interface JournalListProps {
  journals: JournalEntry[];
  onEdit: (journal: JournalEntry) => void;
  onDelete: (id: string) => void;
  onView: (journal: JournalEntry) => void;
}

const moodIcons = {
  amazing: { icon: '🤩', color: 'text-yellow-500', bg: 'bg-yellow-50' },
  happy: { icon: '😊', color: 'text-green-500', bg: 'bg-green-50' },
  good: { icon: '🙂', color: 'text-blue-500', bg: 'bg-blue-50' },
  neutral: { icon: '😐', color: 'text-gray-500', bg: 'bg-gray-50' },
  challenging: { icon: '😔', color: 'text-orange-500', bg: 'bg-orange-50' },
  difficult: { icon: '😞', color: 'text-red-500', bg: 'bg-red-50' },
};

export function JournalList({ journals, onEdit, onDelete, onView }: JournalListProps) {
  const sortedJournals = [...journals].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="space-y-4">
      {sortedJournals.map((journal) => {
        const moodData = journal.mood ? moodIcons[journal.mood] : null;

        return (
          <div
            key={journal.id}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1" onClick={() => onView(journal)}>
                <div className="flex items-center space-x-3 mb-2">
                  <BookOpen className="w-5 h-5 text-blue-500" />
                  <h3 className="text-xl font-semibold cursor-pointer hover:text-blue-600">
                    {journal.title}
                  </h3>
                  {journal.isPrivate && (
                    <Lock className="w-4 h-4 text-gray-400" title="Private" />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mb-3">
                  <span className="flex items-center space-x-1">
                    <span>📅</span>
                    <span>{format(new Date(journal.date), 'MMMM d, yyyy')}</span>
                  </span>

                  {journal.location && (
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{journal.location}</span>
                    </span>
                  )}

                  {journal.weather && (
                    <span className="flex items-center space-x-1">
                      <Cloud className="w-4 h-4" />
                      <span>{journal.weather}</span>
                    </span>
                  )}

                  {moodData && (
                    <span className={`flex items-center space-x-1 ${moodData.bg} px-2 py-1 rounded-full`}>
                      <span>{moodData.icon}</span>
                      <span className="capitalize">{journal.mood}</span>
                    </span>
                  )}
                </div>

                <p className="text-gray-700 mb-3 line-clamp-3">{journal.content}</p>

                {journal.photos && journal.photos.length > 0 && (
                  <div className="flex items-center space-x-2 text-sm text-gray-500 mb-3">
                    <span>📷</span>
                    <span>{journal.photos.length} photos</span>
                  </div>
                )}

                {journal.tags && journal.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {journal.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex space-x-2 ml-4">
                <button
                  onClick={() => onEdit(journal)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Edit"
                >
                  <Edit className="w-5 h-5" />
                </button>
                <button
                  onClick={() => onDelete(journal.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {journals.length === 0 && (
        <div className="text-center py-16 bg-white rounded-lg">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No journal entries yet</h3>
          <p className="text-gray-500">Start documenting your travel experiences!</p>
        </div>
      )}
    </div>
  );
}
