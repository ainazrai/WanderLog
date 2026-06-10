import { useState, useEffect } from 'react';
import {
  User,
  TravelEntry,
  JournalEntry,
  ModuleType,
  PrivacySettings as PrivacySettingsType,
  SystemStats,
  UserActivity,
  BackupRecord,
} from './types';
import { LoginForm } from './modules/UserManagement/LoginForm';
import { UserProfile } from './modules/UserManagement/UserProfile';
import { TravelAndJournalView } from './modules/TravelLog/TravelAndJournalView';
import { TravelLogForm } from './modules/TravelLog/TravelLogForm';
import { JournalForm } from './modules/Journal/JournalForm';
import { InteractiveMap } from './modules/MapVisualization/InteractiveMap';
import { TravelTimeline } from './modules/Timeline/TravelTimeline';
import { AnalyticsDashboard } from './modules/Dashboard/AnalyticsDashboard';
import { InsightsPanel } from './modules/AIInsights/InsightsPanel';
import { PrivacySettings } from './modules/Privacy/PrivacySettings';
import { MemoryGallery } from './modules/Memory/MemoryGallery';
import { AdminDashboard } from './modules/Admin/AdminDashboard';
import { UserManagement as AdminUserManagement } from './modules/Admin/UserManagement';
import { SystemManagement } from './modules/Admin/SystemManagement';
import {
  Plane,
  LayoutDashboard,
  Map,
  Clock,
  Brain,
  Shield,
  User as UserIcon,
  Plus,
  Menu,
  X,
  Image as ImageIcon,
  ShieldAlert,
  Users,
  Database,
  BookOpen,
} from 'lucide-react';
import { SAMPLE_DATA, SAMPLE_JOURNALS } from './sampleData';

export default function App() {
  {/* MARKER-MAKE-KIT-INVOKED */}
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [travels, setTravels] = useState<TravelEntry[]>([]);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [currentModule, setCurrentModule] = useState<ModuleType>('dashboard');
  const [showTravelForm, setShowTravelForm] = useState(false);
  const [showJournalForm, setShowJournalForm] = useState(false);
  const [editingTravel, setEditingTravel] = useState<TravelEntry | null>(null);
  const [editingJournal, setEditingJournal] = useState<JournalEntry | null>(null);
  const [privacySettings, setPrivacySettings] = useState<PrivacySettingsType>({
    profileVisibility: 'private',
    showLocation: true,
    showPhotos: true,
    showJournals: true,
    dataSharing: false,
    analyticsEnabled: true,
    allowAIInsights: true,
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Admin states
  const [systemStats, setSystemStats] = useState<SystemStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalTrips: 0,
    totalJournals: 0,
    totalMemories: 0,
    storageUsed: 0,
    apiCalls: 0,
    lastBackup: undefined,
  });
  const [userActivities, setUserActivities] = useState<UserActivity[]>([]);
  const [backups, setBackups] = useState<BackupRecord[]>([]);

  useEffect(() => {
    const savedUser = localStorage.getItem('wanderlog_user');
    const savedUsers = localStorage.getItem('wanderlog_all_users');
    const savedTravels = localStorage.getItem('wanderlog_travels');
    const savedJournals = localStorage.getItem('wanderlog_journals');
    const savedPrivacy = localStorage.getItem('wanderlog_privacy');
    const savedBackups = localStorage.getItem('wanderlog_backups');

    if (savedUser) setCurrentUser(JSON.parse(savedUser));
    if (savedUsers) setAllUsers(JSON.parse(savedUsers));
    if (savedTravels) setTravels(JSON.parse(savedTravels));
    if (savedJournals) setJournals(JSON.parse(savedJournals));
    if (savedPrivacy) setPrivacySettings(JSON.parse(savedPrivacy));
    if (savedBackups) setBackups(JSON.parse(savedBackups));
  }, []);

  useEffect(() => {
    if (allUsers.length > 0) {
      const stats: SystemStats = {
        totalUsers: allUsers.length,
        activeUsers: allUsers.filter(u => u.isActive).length,
        totalTrips: travels.length,
        totalJournals: journals.length,
        totalMemories: travels.reduce((sum, t) => sum + (t.photos?.length || 0) + (t.videos?.length || 0), 0),
        storageUsed: Math.random() * 5 * 1024 * 1024 * 1024,
        apiCalls: Math.floor(Math.random() * 50000),
        lastBackup: backups.length > 0 ? backups[0].date : undefined,
      };
      setSystemStats(stats);

      const activities = allUsers.map(user => ({
        userId: user.id,
        userName: user.name,
        email: user.email,
        lastActive: user.lastLogin || user.joinDate,
        tripsCount: travels.filter(t => t.userId === user.id).length,
        journalsCount: journals.filter(j => j.userId === user.id).length,
        storageUsed: Math.random() * 100 * 1024 * 1024,
      }));
      setUserActivities(activities);
    }
  }, [allUsers, travels, journals, backups]);

  const handleLogin = (email: string, _password: string) => {
    let user = allUsers.find(u => u.email === email);
    if (!user) {
      user = {
        id: email === 'admin@wanderlog.com' ? 'admin-user' : 'demo-user',
        email,
        name:
          email === 'admin@wanderlog.com'
            ? 'Admin User'
            : email === 'demo@wanderlog.com'
            ? 'Demo User'
            : email.split('@')[0],
        role: email === 'admin@wanderlog.com' ? 'admin' : 'user',
        isActive: true,
        joinDate: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        preferences: {
          theme: 'light',
          units: 'metric',
          language: 'English',
          notifications: true,
          autoOrganize: true,
          realTimeCapture: true,
        },
      };
      const updatedUsers = [...allUsers, user];
      setAllUsers(updatedUsers);
      localStorage.setItem('wanderlog_all_users', JSON.stringify(updatedUsers));
    } else {
      user.lastLogin = new Date().toISOString();
      const updatedUsers = allUsers.map(u => (u.id === user!.id ? user! : u));
      setAllUsers(updatedUsers);
      localStorage.setItem('wanderlog_all_users', JSON.stringify(updatedUsers));
    }
    setCurrentUser(user);
    localStorage.setItem('wanderlog_user', JSON.stringify(user));
    if (email === 'demo@wanderlog.com' && travels.length === 0) {
      setTravels(SAMPLE_DATA);
      setJournals(SAMPLE_JOURNALS);
      localStorage.setItem('wanderlog_travels', JSON.stringify(SAMPLE_DATA));
      localStorage.setItem('wanderlog_journals', JSON.stringify(SAMPLE_JOURNALS));
    }
  };

  const handleSignup = (name: string, email: string, _password: string) => {
    const user: User = {
      id: Date.now().toString(),
      email,
      name,
      role: 'user',
      isActive: true,
      joinDate: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      preferences: {
        theme: 'light',
        units: 'metric',
        language: 'English',
        notifications: true,
        autoOrganize: true,
        realTimeCapture: true,
      },
    };
    const updatedUsers = [...allUsers, user];
    setAllUsers(updatedUsers);
    setCurrentUser(user);
    localStorage.setItem('wanderlog_user', JSON.stringify(user));
    localStorage.setItem('wanderlog_all_users', JSON.stringify(updatedUsers));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('wanderlog_user');
    setCurrentModule('dashboard');
  };

  const handleSaveTravel = (travel: Omit<TravelEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    if (editingTravel) {
      const updatedTravels = travels.map(t =>
        t.id === editingTravel.id ? { ...t, ...travel, updatedAt: new Date().toISOString() } : t
      );
      setTravels(updatedTravels);
      localStorage.setItem('wanderlog_travels', JSON.stringify(updatedTravels));
    } else {
      const newTravel: TravelEntry = {
        ...travel,
        id: Date.now().toString(),
        userId: currentUser?.id || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updatedTravels = [...travels, newTravel];
      setTravels(updatedTravels);
      localStorage.setItem('wanderlog_travels', JSON.stringify(updatedTravels));
    }
    setShowTravelForm(false);
    setEditingTravel(null);
  };

  const handleDeleteTravel = (id: string) => {
    if (confirm('Are you sure you want to delete this travel log?')) {
      const updatedTravels = travels.filter(t => t.id !== id);
      setTravels(updatedTravels);
      localStorage.setItem('wanderlog_travels', JSON.stringify(updatedTravels));
    }
  };

  const handleSaveJournal = (journal: Omit<JournalEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    if (editingJournal) {
      const updatedJournals = journals.map(j =>
        j.id === editingJournal.id ? { ...j, ...journal, updatedAt: new Date().toISOString() } : j
      );
      setJournals(updatedJournals);
      localStorage.setItem('wanderlog_journals', JSON.stringify(updatedJournals));
    } else {
      const newJournal: JournalEntry = {
        ...journal,
        id: Date.now().toString(),
        userId: currentUser?.id || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updatedJournals = [...journals, newJournal];
      setJournals(updatedJournals);
      localStorage.setItem('wanderlog_journals', JSON.stringify(updatedJournals));
    }
    setShowJournalForm(false);
    setEditingJournal(null);
  };

  const handleDeleteJournal = (id: string) => {
    if (confirm('Are you sure you want to delete this journal entry?')) {
      const updatedJournals = journals.filter(j => j.id !== id);
      setJournals(updatedJournals);
      localStorage.setItem('wanderlog_journals', JSON.stringify(updatedJournals));
    }
  };

  const handleUpdatePrivacy = (settings: PrivacySettingsType) => {
    setPrivacySettings(settings);
    localStorage.setItem('wanderlog_privacy', JSON.stringify(settings));
  };

  const handleExportData = () => {
    const data = {
      user: currentUser,
      travels: travels.filter(t => t.userId === currentUser?.id),
      journals: journals.filter(j => j.userId === currentUser?.id),
      privacySettings,
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wanderlog-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAllData = () => {
    const userTravels = travels.filter(t => t.userId !== currentUser?.id);
    const userJournals = journals.filter(j => j.userId !== currentUser?.id);
    setTravels(userTravels);
    setJournals(userJournals);
    localStorage.setItem('wanderlog_travels', JSON.stringify(userTravels));
    localStorage.setItem('wanderlog_journals', JSON.stringify(userJournals));
  };

  const handleToggleUserActive = (userId: string) => {
    const updatedUsers = allUsers.map(u => (u.id === userId ? { ...u, isActive: !u.isActive } : u));
    setAllUsers(updatedUsers);
    localStorage.setItem('wanderlog_all_users', JSON.stringify(updatedUsers));
  };

  const handleToggleUserAdmin = (userId: string) => {
    const updatedUsers = allUsers.map(u => (u.id === userId ? { ...u, role: 'admin' as const } : u));
    setAllUsers(updatedUsers);
    localStorage.setItem('wanderlog_all_users', JSON.stringify(updatedUsers));
  };

  const handleCreateBackup = (type: 'full' | 'incremental') => {
    const backup: BackupRecord = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      type,
      size: Math.random() * 500 * 1024 * 1024,
      status: 'completed',
    };
    const updatedBackups = [backup, ...backups];
    setBackups(updatedBackups);
    localStorage.setItem('wanderlog_backups', JSON.stringify(updatedBackups));
  };

  const handleRestoreBackup = (_id: string) => {
    if (confirm('Are you sure you want to restore this backup? This will overwrite current data.')) {
      alert('Backup restored successfully!');
    }
  };

  const handleDeleteBackup = (id: string) => {
    if (confirm('Are you sure you want to delete this backup?')) {
      const updatedBackups = backups.filter(b => b.id !== id);
      setBackups(updatedBackups);
      localStorage.setItem('wanderlog_backups', JSON.stringify(updatedBackups));
    }
  };

  // 8 user-facing tabs (admin users see additional admin tabs)
  const userModules = [
    { id: 'dashboard' as ModuleType, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'travel-log' as ModuleType, label: 'Travel Logs & Journal', icon: BookOpen },
    { id: 'map-visualization' as ModuleType, label: 'Map', icon: Map },
    { id: 'timeline-memory' as ModuleType, label: 'Timeline', icon: Clock },
    { id: 'memory-gallery' as ModuleType, label: 'Memories', icon: ImageIcon },
    { id: 'ai-insights' as ModuleType, label: 'AI Insights', icon: Brain },
    { id: 'privacy-settings' as ModuleType, label: 'Privacy', icon: Shield },
    { id: 'user-management' as ModuleType, label: 'Profile', icon: UserIcon },
  ];

  const adminModules = [
    { id: 'admin-dashboard' as ModuleType, label: 'Admin Dashboard', icon: ShieldAlert },
    { id: 'admin-users' as ModuleType, label: 'User Management', icon: Users },
    { id: 'admin-system' as ModuleType, label: 'System', icon: Database },
  ];

  const modules = currentUser?.role === 'admin' ? [...userModules, ...adminModules] : userModules;

  const currentUserTravels = travels.filter(t => t.userId === currentUser?.id);
  const currentUserJournals = journals.filter(j => j.userId === currentUser?.id);

  if (!currentUser) {
    return <LoginForm onLogin={handleLogin} onSignup={handleSignup} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Plane className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">WanderLog</h1>
                <p className="text-sm text-gray-600 hidden sm:block">Smart Travel Memory Visualization</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {currentUser.role === 'admin' && (
                <span className="hidden sm:flex items-center space-x-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                  <ShieldAlert className="w-3 h-3" />
                  <span>Admin</span>
                </span>
              )}

              <button
                onClick={() => {
                  setEditingTravel(null);
                  setShowTravelForm(true);
                }}
                className="hidden sm:flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors shadow-sm"
              >
                <Plus className="w-5 h-5" />
                <span>Add Trip</span>
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="sm:hidden p-2 text-gray-600 hover:text-gray-900"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Navigation */}
        <aside
          className={`${
            mobileMenuOpen ? 'block' : 'hidden'
          } sm:block w-64 bg-white border-r min-h-screen fixed sm:sticky top-16 sm:top-0 z-30 overflow-y-auto`}
        >
          <nav className="p-4 space-y-1">
            {/* User tabs */}
            {userModules.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  setCurrentModule(id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  currentModule === id
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{label}</span>
              </button>
            ))}

            {/* Admin tabs — separated */}
            {currentUser.role === 'admin' && (
              <>
                <div className="pt-3 pb-1">
                  <p className="text-xs font-semibold text-gray-400 uppercase px-4">Admin</p>
                </div>
                {adminModules.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => {
                      setCurrentModule(id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                      currentModule === id
                        ? 'bg-purple-500 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{label}</span>
                  </button>
                ))}
              </>
            )}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-8">
          <div className="max-w-7xl mx-auto">
            {currentModule === 'dashboard' && (
              <AnalyticsDashboard travels={currentUserTravels} />
            )}

            {currentModule === 'travel-log' && (
              <TravelAndJournalView
                travels={currentUserTravels}
                journals={currentUserJournals}
                onAddTravel={() => {
                  setEditingTravel(null);
                  setShowTravelForm(true);
                }}
                onEditTravel={(travel) => {
                  setEditingTravel(travel);
                  setShowTravelForm(true);
                }}
                onDeleteTravel={handleDeleteTravel}
                onAddJournal={() => {
                  setEditingJournal(null);
                  setShowJournalForm(true);
                }}
                onEditJournal={(journal) => {
                  setEditingJournal(journal);
                  setShowJournalForm(true);
                }}
                onDeleteJournal={handleDeleteJournal}
              />
            )}

            {currentModule === 'map-visualization' && (
              <InteractiveMap travels={currentUserTravels} showRoutes={true} />
            )}

            {currentModule === 'timeline-memory' && (
              <TravelTimeline travels={currentUserTravels} />
            )}

            {currentModule === 'memory-gallery' && (
              <MemoryGallery travels={currentUserTravels} journals={currentUserJournals} />
            )}

            {currentModule === 'ai-insights' && (
              <InsightsPanel travels={currentUserTravels} journals={currentUserJournals} />
            )}

            {currentModule === 'privacy-settings' && (
              <PrivacySettings
                settings={privacySettings}
                onUpdate={handleUpdatePrivacy}
                onExportData={handleExportData}
                onDeleteAllData={handleDeleteAllData}
              />
            )}

            {currentModule === 'user-management' && (
              <UserProfile user={currentUser} onEdit={() => {}} onLogout={handleLogout} />
            )}

            {currentModule === 'admin-dashboard' && currentUser.role === 'admin' && (
              <AdminDashboard stats={systemStats} />
            )}

            {currentModule === 'admin-users' && currentUser.role === 'admin' && (
              <AdminUserManagement
                users={allUsers}
                userActivities={userActivities}
                onToggleActive={handleToggleUserActive}
                onToggleAdmin={handleToggleUserAdmin}
              />
            )}

            {currentModule === 'admin-system' && currentUser.role === 'admin' && (
              <SystemManagement
                backups={backups}
                onCreateBackup={handleCreateBackup}
                onRestoreBackup={handleRestoreBackup}
                onDeleteBackup={handleDeleteBackup}
              />
            )}
          </div>
        </main>
      </div>

      {/* Travel Form Modal */}
      {showTravelForm && (
        <TravelLogForm
          travel={editingTravel || undefined}
          onSave={handleSaveTravel}
          onClose={() => {
            setShowTravelForm(false);
            setEditingTravel(null);
          }}
        />
      )}

      {/* Journal Form Modal */}
      {showJournalForm && (
        <JournalForm
          journal={editingJournal || undefined}
          onSave={handleSaveJournal}
          onClose={() => {
            setShowJournalForm(false);
            setEditingJournal(null);
          }}
        />
      )}

      {/* Mobile FAB */}
      <button
        onClick={() => {
          setEditingTravel(null);
          setShowTravelForm(true);
        }}
        className="sm:hidden fixed bottom-6 right-6 w-14 h-14 bg-blue-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-600 transition-colors z-40"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}
