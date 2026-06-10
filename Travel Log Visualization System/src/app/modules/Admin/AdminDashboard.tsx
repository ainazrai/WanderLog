import { SystemStats } from '../../types';
import { Users, MapPin, BookOpen, Image, Database, Activity, Shield, Clock } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface AdminDashboardProps {
  stats: SystemStats;
}

export function AdminDashboard({ stats }: AdminDashboardProps) {
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  // Mock data for charts
  const userGrowthData = [
    { month: 'Jan', users: 45 },
    { month: 'Feb', users: 62 },
    { month: 'Mar', users: 78 },
    { month: 'Apr', users: 95 },
    { month: 'May', users: stats.totalUsers },
  ];

  const activityData = [
    { day: 'Mon', trips: 12, journals: 18 },
    { day: 'Tue', trips: 15, journals: 22 },
    { day: 'Wed', trips: 18, journals: 25 },
    { day: 'Thu', trips: 14, journals: 20 },
    { day: 'Fri', trips: 20, journals: 30 },
    { day: 'Sat', trips: 25, journals: 35 },
    { day: 'Sun', trips: 22, journals: 28 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Admin Dashboard</h2>
        <p className="text-gray-600">Monitor system health and user activity</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<Users className="w-6 h-6 text-blue-500" />}
          label="Total Users"
          value={stats.totalUsers.toLocaleString()}
          subValue={`${stats.activeUsers} active`}
          color="bg-blue-50"
        />
        <StatCard
          icon={<MapPin className="w-6 h-6 text-green-500" />}
          label="Total Trips"
          value={stats.totalTrips.toLocaleString()}
          color="bg-green-50"
        />
        <StatCard
          icon={<BookOpen className="w-6 h-6 text-purple-500" />}
          label="Journals"
          value={stats.totalJournals.toLocaleString()}
          color="bg-purple-50"
        />
        <StatCard
          icon={<Image className="w-6 h-6 text-pink-500" />}
          label="Memories"
          value={stats.totalMemories.toLocaleString()}
          color="bg-pink-50"
        />
      </div>

      {/* System Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="font-semibold mb-4 flex items-center space-x-2">
            <Database className="w-5 h-5 text-blue-500" />
            <span>System Resources</span>
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Storage Used</span>
                <span className="text-sm font-medium">{formatBytes(stats.storageUsed)} / 100 GB</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${(stats.storageUsed / (100 * 1024 * 1024 * 1024)) * 100}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">API Calls (Today)</span>
                <span className="text-sm font-medium">{stats.apiCalls.toLocaleString()} / 100,000</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${(stats.apiCalls / 100000) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="pt-2 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>Last Backup</span>
                </span>
                <span className="text-sm font-medium">
                  {stats.lastBackup ? new Date(stats.lastBackup).toLocaleDateString() : 'Never'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="font-semibold mb-4 flex items-center space-x-2">
            <Activity className="w-5 h-5 text-green-500" />
            <span>System Status</span>
          </h3>
          <div className="space-y-3">
            <StatusItem label="Database" status="operational" />
            <StatusItem label="API Server" status="operational" />
            <StatusItem label="File Storage" status="operational" />
            <StatusItem label="AI Services" status="operational" />
            <StatusItem label="Backup System" status="operational" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="font-semibold mb-4">User Growth</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={userGrowthData}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="font-semibold mb-4">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={activityData}>
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="trips" fill="#3b82f6" />
              <Bar dataKey="journals" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors text-left">
            <Database className="w-6 h-6 text-blue-500 mb-2" />
            <p className="text-sm font-medium">Backup Database</p>
          </button>
          <button className="p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors text-left">
            <Activity className="w-6 h-6 text-green-500 mb-2" />
            <p className="text-sm font-medium">View Logs</p>
          </button>
          <button className="p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors text-left">
            <Shield className="w-6 h-6 text-purple-500 mb-2" />
            <p className="text-sm font-medium">Security Audit</p>
          </button>
          <button className="p-4 bg-pink-50 rounded-lg hover:bg-pink-100 transition-colors text-left">
            <Users className="w-6 h-6 text-pink-500 mb-2" />
            <p className="text-sm font-medium">User Reports</p>
          </button>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subValue?: string;
  color: string;
}

function StatCard({ icon, label, value, subValue, color }: StatCardProps) {
  return (
    <div className={`${color} rounded-lg p-4`}>
      <div className="flex items-center space-x-3 mb-2">
        {icon}
        <p className="text-sm text-gray-600">{label}</p>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      {subValue && <p className="text-xs text-gray-600 mt-1">{subValue}</p>}
    </div>
  );
}

interface StatusItemProps {
  label: string;
  status: 'operational' | 'degraded' | 'down';
}

function StatusItem({ label, status }: StatusItemProps) {
  const statusConfig = {
    operational: { color: 'bg-green-500', text: 'Operational' },
    degraded: { color: 'bg-yellow-500', text: 'Degraded' },
    down: { color: 'bg-red-500', text: 'Down' },
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-700">{label}</span>
      <div className="flex items-center space-x-2">
        <div className={`w-2 h-2 rounded-full ${config.color}`}></div>
        <span className="text-xs text-gray-600">{config.text}</span>
      </div>
    </div>
  );
}
