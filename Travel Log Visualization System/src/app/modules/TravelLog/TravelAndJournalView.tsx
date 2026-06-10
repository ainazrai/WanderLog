import { useState } from 'react';
import { TravelEntry, JournalEntry } from '../../types';
import { TravelLogList } from './TravelLogList';
import { JournalList } from '../Journal/JournalList';
import { Plus, BookOpen, MapPin } from 'lucide-react';

interface TravelAndJournalViewProps {
  travels: TravelEntry[];
  journals: JournalEntry[];
  onAddTravel: () => void;
  onEditTravel: (travel: TravelEntry) => void;
  onDeleteTravel: (id: string) => void;
  onAddJournal: () => void;
  onEditJournal: (journal: JournalEntry) => void;
  onDeleteJournal: (id: string) => void;
}

export function TravelAndJournalView({
  travels,
  journals,
  onAddTravel,
  onEditTravel,
  onDeleteTravel,
  onAddJournal,
  onEditJournal,
  onDeleteJournal,
}: TravelAndJournalViewProps) {
  const [activeTab, setActiveTab] = useState<'travels' | 'journal'>('travels');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Travel Logs & Journal</h2>
          <p className="text-gray-500 text-sm mt-0.5">Your trips and written memories in one place</p>
        </div>
        <div className="flex items-center space-x-2">
          {activeTab === 'travels' ? (
            <button
              onClick={onAddTravel}
              className="flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Add Trip</span>
            </button>
          ) : (
            <button
              onClick={onAddJournal}
              className="flex items-center space-x-2 bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>New Entry</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('travels')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'travels'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Trips ({travels.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('journal')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'journal'
              ? 'bg-white text-purple-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Journal ({journals.length})</span>
        </button>
      </div>

      {/* Content */}
      {activeTab === 'travels' && (
        <TravelLogList
          travels={travels}
          onEdit={onEditTravel}
          onDelete={onDeleteTravel}
          onView={() => {}}
        />
      )}

      {activeTab === 'journal' && (
        <JournalList
          journals={journals}
          onEdit={onEditJournal}
          onDelete={onDeleteJournal}
          onView={() => {}}
        />
      )}
    </div>
  );
}
