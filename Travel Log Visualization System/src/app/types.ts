// User Management Types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  bio?: string;
  joinDate: string;
  lastLogin?: string;
  role: 'user' | 'admin';
  isActive: boolean;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  units: 'metric' | 'imperial';
  language: string;
  notifications: boolean;
  autoOrganize: boolean;
  realTimeCapture: boolean;
}

// Travel Log Types
export interface TravelEntry {
  id: string;
  userId: string;
  title: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  startDate: string;
  endDate: string;
  duration: number;
  description: string;
  photos?: string[];
  videos?: string[];
  tags?: string[];
  rating?: number;
  budget?: number;
  currency?: string;
  accommodation?: string;
  transportation?: string;
  highlights?: string[];
  activities?: Activity[];
  expenses?: Expense[];
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  date: string;
  location?: string;
  duration?: number;
  cost?: number;
  rating?: number;
}

export interface Expense {
  id: string;
  category: 'accommodation' | 'food' | 'transportation' | 'activities' | 'shopping' | 'other';
  amount: number;
  currency: string;
  description: string;
  date: string;
}

export interface MediaFile {
  id: string;
  url: string;
  type: 'photo' | 'video';
  caption?: string;
  location?: string;
  capturedAt: string;
  thumbnail?: string;
}

// GPS & Map Types
export interface MapPin {
  id: string;
  travelId: string;
  latitude: number;
  longitude: number;
  title: string;
  type: 'city' | 'attraction' | 'accommodation' | 'restaurant' | 'activity' | 'other';
  icon?: string;
}

export interface Route {
  id: string;
  from: { lat: number; lng: number; city: string };
  to: { lat: number; lng: number; city: string };
  distance?: number;
  mode?: 'flight' | 'train' | 'car' | 'bus' | 'boat' | 'walking';
  duration?: number;
}

// Memory & Timeline Types
export interface JournalEntry {
  id: string;
  userId: string;
  travelId?: string;
  title: string;
  content: string;
  date: string;
  mood?: 'amazing' | 'happy' | 'good' | 'neutral' | 'challenging' | 'difficult';
  weather?: string;
  location?: string;
  photos?: MediaFile[];
  tags?: string[];
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Memory {
  id: string;
  travelId: string;
  journalId?: string;
  title: string;
  description: string;
  date: string;
  media?: MediaFile[];
  mood?: 'amazing' | 'happy' | 'good' | 'neutral' | 'challenging';
  location?: string;
  tags?: string[];
}

// Analytics Types
export interface TravelStats {
  totalTrips: number;
  totalCountries: number;
  totalCities: number;
  totalDays: number;
  totalDistance: number;
  totalBudget: number;
  totalActivities: number;
  totalMemories: number;
  favoriteCountry?: string;
  favoriteMonth?: string;
  averageTripDuration: number;
  averageTripBudget: number;
}

// AI Insights Types
export interface AIInsight {
  id: string;
  type: 'summary' | 'pattern' | 'recommendation' | 'reflection';
  title: string;
  content: string;
  generatedAt: string;
  relatedTravelIds?: string[];
  confidence?: number;
}

export interface TravelPattern {
  type: string;
  frequency: number;
  description: string;
  trend?: 'increasing' | 'decreasing' | 'stable';
}

export interface Recommendation {
  destination: string;
  country: string;
  reason: string;
  confidence: number;
  bestTime?: string;
  estimatedBudget?: number;
  activities?: string[];
}

// Privacy Settings Types
export interface PrivacySettings {
  profileVisibility: 'public' | 'private' | 'friends';
  showLocation: boolean;
  showPhotos: boolean;
  showJournals: boolean;
  dataSharing: boolean;
  analyticsEnabled: boolean;
  allowAIInsights: boolean;
}

// Admin Types
export interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  totalTrips: number;
  totalJournals: number;
  totalMemories: number;
  storageUsed: number;
  apiCalls: number;
  lastBackup?: string;
}

export interface UserActivity {
  userId: string;
  userName: string;
  email: string;
  lastActive: string;
  tripsCount: number;
  journalsCount: number;
  storageUsed: number;
}

export interface BackupRecord {
  id: string;
  date: string;
  type: 'full' | 'incremental';
  size: number;
  status: 'completed' | 'failed' | 'in-progress';
}

// System Types
export type ModuleType =
  | 'dashboard'
  | 'travel-log'
  | 'map-visualization'
  | 'timeline-memory'
  | 'journal'
  | 'memory-gallery'
  | 'ai-insights'
  | 'privacy-settings'
  | 'user-management'
  | 'admin-dashboard'
  | 'admin-users'
  | 'admin-system';

export interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: string;
}
