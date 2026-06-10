import { TravelEntry, JournalEntry, MediaFile } from '../../types';
import { useState, useMemo } from 'react';
import { Image as ImageIcon, Video, MapPin, Calendar, Tag, Search } from 'lucide-react';
import { format } from 'date-fns';

interface MemoryGalleryProps {
  travels: TravelEntry[];
  journals: JournalEntry[];
}

export function MemoryGallery({ travels, journals }: MemoryGalleryProps) {
  const [filter, setFilter] = useState<'all' | 'photos' | 'videos'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Collect all media from travels and journals
  const allMedia = useMemo(() => {
    const mediaItems: Array<{
      media: MediaFile;
      source: 'travel' | 'journal';
      sourceId: string;
      sourceTitle: string;
      location?: string;
      date: string;
      tags?: string[];
    }> = [];

    travels.forEach(travel => {
      travel.photos?.forEach(photo => {
        mediaItems.push({
          media: photo,
          source: 'travel',
          sourceId: travel.id,
          sourceTitle: travel.title,
          location: `${travel.city}, ${travel.country}`,
          date: travel.startDate,
          tags: travel.tags,
        });
      });

      travel.videos?.forEach(video => {
        mediaItems.push({
          media: video,
          source: 'travel',
          sourceId: travel.id,
          sourceTitle: travel.title,
          location: `${travel.city}, ${travel.country}`,
          date: travel.startDate,
          tags: travel.tags,
        });
      });
    });

    journals.forEach(journal => {
      journal.photos?.forEach(photo => {
        mediaItems.push({
          media: photo,
          source: 'journal',
          sourceId: journal.id,
          sourceTitle: journal.title,
          location: journal.location,
          date: journal.date,
          tags: journal.tags,
        });
      });
    });

    return mediaItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [travels, journals]);

  // Filter media
  const filteredMedia = useMemo(() => {
    let result = allMedia;

    if (filter !== 'all') {
      result = result.filter(item =>
        filter === 'photos' ? item.media.type === 'photo' : item.media.type === 'video'
      );
    }

    if (searchQuery) {
      result = result.filter(item =>
        item.sourceTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.media.caption?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedTag) {
      result = result.filter(item => item.tags?.includes(selectedTag));
    }

    return result;
  }, [allMedia, filter, searchQuery, selectedTag]);

  // Get all unique tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    allMedia.forEach(item => {
      item.tags?.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [allMedia]);

  // Group by date
  const groupedByDate = useMemo(() => {
    const groups: Record<string, typeof filteredMedia> = {};
    filteredMedia.forEach(item => {
      const monthYear = format(new Date(item.date), 'MMMM yyyy');
      if (!groups[monthYear]) {
        groups[monthYear] = [];
      }
      groups[monthYear].push(item);
    });
    return groups;
  }, [filteredMedia]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">Memory Gallery</h2>
        <p className="text-gray-600">
          All your travel photos and videos in one place, automatically organized
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search memories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Type Filter */}
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === 'all'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({allMedia.length})
          </button>
          <button
            onClick={() => setFilter('photos')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
              filter === 'photos'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Photos ({allMedia.filter(m => m.media.type === 'photo').length})</span>
          </button>
          <button
            onClick={() => setFilter('videos')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
              filter === 'videos'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Videos ({allMedia.filter(m => m.media.type === 'video').length})</span>
          </button>
        </div>

        {/* Tag Filter */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-gray-600 flex items-center space-x-1">
              <Tag className="w-4 h-4" />
              <span>Tags:</span>
            </span>
            <button
              onClick={() => setSelectedTag(null)}
              className={`text-xs px-2 py-1 rounded-full transition-colors ${
                selectedTag === null
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`text-xs px-2 py-1 rounded-full transition-colors ${
                  selectedTag === tag
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Gallery */}
      {Object.keys(groupedByDate).length > 0 ? (
        Object.entries(groupedByDate).map(([monthYear, items]) => (
          <div key={monthYear} className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 sticky top-0 bg-gray-50 py-2 z-10">
              {monthYear}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((item, index) => (
                <div
                  key={`${item.sourceId}-${item.media.id}-${index}`}
                  className="relative group bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow"
                >
                  {/* Media */}
                  <div className="aspect-square bg-gray-200 flex items-center justify-center">
                    {item.media.type === 'photo' ? (
                      item.media.url ? (
                        <img
                          src={item.media.url}
                          alt={item.media.caption || item.sourceTitle}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-12 h-12 text-gray-400" />
                      )
                    ) : (
                      <div className="relative w-full h-full bg-gray-800 flex items-center justify-center">
                        {item.media.thumbnail ? (
                          <img
                            src={item.media.thumbnail}
                            alt={item.media.caption || item.sourceTitle}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Video className="w-12 h-12 text-white opacity-50" />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-12 h-12 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                            <div className="w-0 h-0 border-t-8 border-t-transparent border-l-12 border-l-white border-b-8 border-b-transparent ml-1"></div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Overlay Info */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-sm font-medium truncate">
                      {item.sourceTitle}
                    </p>
                    {item.location && (
                      <p className="text-white text-xs flex items-center space-x-1 mt-1">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{item.location}</span>
                      </p>
                    )}
                    {item.media.caption && (
                      <p className="text-white text-xs mt-1 truncate">{item.media.caption}</p>
                    )}
                  </div>

                  {/* Source badge */}
                  <div className="absolute top-2 right-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      item.source === 'travel'
                        ? 'bg-blue-500 text-white'
                        : 'bg-purple-500 text-white'
                    }`}>
                      {item.source === 'travel' ? '✈️' : '📔'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-16 bg-white rounded-lg">
          <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No memories found</h3>
          <p className="text-gray-500">
            {searchQuery || selectedTag
              ? 'Try adjusting your filters'
              : 'Start adding photos and videos to your travels and journals!'}
          </p>
        </div>
      )}
    </div>
  );
}
