import { useState, useRef } from 'react';
import { TravelEntry, Activity, Expense } from '../../types';
import { X, Save, MapPin, Loader2, Upload, Image as ImageIcon, Video, Trash2 } from 'lucide-react';
import { ActivityExpenseTracker } from './ActivityExpenseTracker';

interface TravelLogFormProps {
  travel?: TravelEntry;
  onSave: (travel: Omit<TravelEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
}

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'MYR', 'SGD', 'CAD', 'CHF', 'CNY', 'KRW', 'THB'];

export function TravelLogForm({ travel, onSave, onClose }: TravelLogFormProps) {
  const [formData, setFormData] = useState({
    title: travel?.title || '',
    city: travel?.city || '',
    country: travel?.country || '',
    latitude: travel?.latitude || 0,
    longitude: travel?.longitude || 0,
    startDate: travel?.startDate || '',
    endDate: travel?.endDate || '',
    duration: travel?.duration || 1,
    description: travel?.description || '',
    budget: travel?.budget || 0,
    currency: travel?.currency || 'USD',
    accommodation: travel?.accommodation || '',
    transportation: travel?.transportation || '',
    tags: travel?.tags?.join(', ') || '',
    rating: travel?.rating || 5,
  });

  const [activities, setActivities] = useState<Activity[]>(travel?.activities || []);
  const [expenses, setExpenses] = useState<Expense[]>(travel?.expenses || []);
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeError, setGeocodeError] = useState('');
  const [photos, setPhotos] = useState<string[]>(travel?.photos || []);
  const [videos, setVideos] = useState<string[]>(travel?.videos || []);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const geocodeLocation = async () => {
    if (!formData.city || !formData.country) {
      setGeocodeError('Please enter both city and country first.');
      return;
    }
    setGeocoding(true);
    setGeocodeError('');
    try {
      const query = encodeURIComponent(`${formData.city}, ${formData.country}`);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      if (data && data.length > 0) {
        setFormData(prev => ({
          ...prev,
          latitude: parseFloat(data[0].lat),
          longitude: parseFloat(data[0].lon),
        }));
      } else {
        setGeocodeError('Location not found. Please check the city and country names.');
      }
    } catch {
      setGeocodeError('Failed to look up location. Please try again.');
    } finally {
      setGeocoding(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Auto-geocode if lat/lng not set
    let lat = formData.latitude;
    let lng = formData.longitude;

    if ((!lat || !lng) && formData.city && formData.country) {
      try {
        const query = encodeURIComponent(`${formData.city}, ${formData.country}`);
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`,
          { headers: { 'Accept-Language': 'en' } }
        );
        const data = await res.json();
        if (data && data.length > 0) {
          lat = parseFloat(data[0].lat);
          lng = parseFloat(data[0].lon);
        }
      } catch {}
    }

    const tags = formData.tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    onSave({
      title: formData.title,
      city: formData.city,
      country: formData.country,
      latitude: lat,
      longitude: lng,
      startDate: formData.startDate,
      endDate: formData.endDate,
      duration: formData.duration,
      description: formData.description,
      budget: formData.budget,
      currency: formData.currency,
      accommodation: formData.accommodation,
      transportation: formData.transportation,
      tags,
      highlights: [],
      rating: formData.rating,
      activities,
      expenses,
      photos,
      videos,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'startDate' || name === 'endDate'
        ? {
            duration: calculateDuration(
              name === 'startDate' ? value : prev.startDate,
              name === 'endDate' ? value : prev.endDate
            )
          }
        : {})
    }));
  };

  const calculateDuration = (start: string, end: string): number => {
    if (!start || !end) return 1;
    const diff = new Date(end).getTime() - new Date(start).getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotos(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setVideos(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full my-8">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between rounded-t-lg z-10">
          <h2 className="text-xl font-semibold">
            {travel ? 'Edit Travel Log' : 'Add New Travel Log'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* Basic Information */}
          <div>
            <h3 className="font-semibold mb-3">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Trip Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Summer in Paris"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Paris"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                  placeholder="e.g., France"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Geocode button + result */}
              <div className="md:col-span-2">
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={geocodeLocation}
                    disabled={geocoding || !formData.city || !formData.country}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {geocoding ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <MapPin className="w-4 h-4" />
                    )}
                    <span>{geocoding ? 'Looking up...' : 'Look up location'}</span>
                  </button>
                  {formData.latitude !== 0 && formData.longitude !== 0 && (
                    <span className="text-sm text-green-600 font-medium">
                      ✓ {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
                    </span>
                  )}
                  {geocodeError && (
                    <span className="text-sm text-red-500">{geocodeError}</span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Auto-detects coordinates from city and country — no manual input needed.
                </p>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div>
            <h3 className="font-semibold mb-3">Travel Dates</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                <div className="px-3 py-2 border border-gray-200 rounded-md bg-gray-50">
                  <span className="font-medium">{formData.duration} days</span>
                </div>
              </div>
            </div>
          </div>

          {/* Details */}
          <div>
            <h3 className="font-semibold mb-3">Travel Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Share your travel experience..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Budget</label>
                  <input
                    type="number"
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    placeholder="1000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {CURRENCIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Accommodation</label>
                  <input
                    type="text"
                    name="accommodation"
                    value={formData.accommodation}
                    onChange={handleChange}
                    placeholder="Hotel, Airbnb, Hostel..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Transportation</label>
                  <input
                    type="text"
                    name="transportation"
                    value={formData.transportation}
                    onChange={handleChange}
                    placeholder="Flight, Train, Car..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rating (1–5)</label>
                <input
                  type="number"
                  name="rating"
                  value={formData.rating}
                  onChange={handleChange}
                  min="1"
                  max="5"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="beach, adventure, food, culture"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Photos & Videos */}
          <div>
            <h3 className="font-semibold mb-3">Photos & Videos</h3>
            <div className="space-y-4">
              {/* Photo upload */}
              <div>
                <div className="flex items-center space-x-3 mb-3">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="flex items-center space-x-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-md hover:border-blue-400 hover:bg-blue-50 transition-colors text-gray-600"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Add Photos</span>
                    <Upload className="w-4 h-4" />
                  </button>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="flex items-center space-x-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-md hover:border-purple-400 hover:bg-purple-50 transition-colors text-gray-600"
                  >
                    <Video className="w-4 h-4" />
                    <span>Add Videos</span>
                    <Upload className="w-4 h-4" />
                  </button>
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/*"
                    multiple
                    onChange={handleVideoUpload}
                    className="hidden"
                  />
                </div>

                {photos.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {photos.map((photo, i) => (
                      <div key={i} className="relative group aspect-square">
                        <img
                          src={photo}
                          alt={`Photo ${i + 1}`}
                          className="w-full h-full object-cover rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() => setPhotos(prev => prev.filter((_, idx) => idx !== i))}
                          className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {videos.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {videos.map((video, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded-md border">
                        <div className="flex items-center space-x-2">
                          <Video className="w-4 h-4 text-purple-500" />
                          <span className="text-sm text-gray-600">Video {i + 1}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setVideos(prev => prev.filter((_, idx) => idx !== i))}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Activities and Expenses */}
          <div>
            <h3 className="font-semibold mb-3">Activities & Expenses</h3>
            <ActivityExpenseTracker
              activities={activities}
              expenses={expenses}
              onAddActivity={(activity) => setActivities([...activities, { ...activity, id: Date.now().toString() }])}
              onRemoveActivity={(id) => setActivities(activities.filter(a => a.id !== id))}
              onAddExpense={(expense) => setExpenses([...expenses, { ...expense, id: Date.now().toString() }])}
              onRemoveExpense={(id) => setExpenses(expenses.filter(e => e.id !== id))}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t sticky bottom-0 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{travel ? 'Update' : 'Add'} Travel</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
