import { TravelEntry, TravelStats } from '../../types';
import { MapPin, Globe, Calendar, TrendingUp, DollarSign, Plane } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts';
import { useMemo } from 'react';

interface AnalyticsDashboardProps {
  travels: TravelEntry[];
}

export function AnalyticsDashboard({ travels }: AnalyticsDashboardProps) {
  const stats: TravelStats = useMemo(() => {
    const totalTrips = travels.length;
    const totalCountries = new Set(travels.map(t => t.country)).size;
    const totalCities = new Set(travels.map(t => t.city)).size;
    const totalDays = travels.reduce((sum, t) => sum + t.duration, 0);
    const totalBudget = travels.reduce((sum, t) => sum + (t.budget || 0), 0);

    const countryCount = travels.reduce((acc, t) => {
      acc.set(t.country, (acc.get(t.country) || 0) + 1);
      return acc;
    }, new Map<string, number>());
    const favoriteCountry = Array.from(countryCount.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];

    const monthCount = travels.reduce((acc, t) => {
      const month = new Date(t.startDate).getMonth();
      acc.set(month, (acc.get(month) || 0) + 1);
      return acc;
    }, new Map<number, number>());
    const favoriteMonthIndex = Array.from(monthCount.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const favoriteMonth = favoriteMonthIndex !== undefined ? monthNames[favoriteMonthIndex] : undefined;

    const averageTripDuration = totalTrips > 0 ? totalDays / totalTrips : 0;

    return {
      totalTrips,
      totalCountries,
      totalCities,
      totalDays,
      totalDistance: 0,
      totalBudget,
      favoriteCountry,
      favoriteMonth,
      averageTripDuration,
    };
  }, [travels]);

  // Country distribution
  const countryData = useMemo(() => {
    const data = Array.from(
      travels.reduce((acc, t) => {
        acc.set(t.country, (acc.get(t.country) || 0) + 1);
        return acc;
      }, new Map<string, number>())
    ).map(([country, count]) => ({ name: country, value: count }));

    return data.sort((a, b) => b.value - a.value).slice(0, 10);
  }, [travels]);

  // Trips by year
  const tripsByYear = useMemo(() => {
    return Array.from(
      travels.reduce((acc, t) => {
        const year = new Date(t.startDate).getFullYear();
        acc.set(year, (acc.get(year) || 0) + 1);
        return acc;
      }, new Map<number, number>())
    ).map(([year, count]) => ({ year: year.toString(), trips: count }))
      .sort((a, b) => parseInt(a.year) - parseInt(b.year));
  }, [travels]);

  // Budget by year
  const budgetByYear = useMemo(() => {
    return Array.from(
      travels.reduce((acc, t) => {
        const year = new Date(t.startDate).getFullYear();
        acc.set(year, (acc.get(year) || 0) + (t.budget || 0));
        return acc;
      }, new Map<number, number>())
    ).map(([year, budget]) => ({ year: year.toString(), budget }))
      .sort((a, b) => parseInt(a.year) - parseInt(b.year));
  }, [travels]);

  // Monthly distribution
  const monthlyData = useMemo(() => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthCounts = travels.reduce((acc, t) => {
      const month = new Date(t.startDate).getMonth();
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    return monthNames.map((month, index) => ({
      month,
      trips: monthCounts[index] || 0,
    }));
  }, [travels]);

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#f43f5e', '#84cc16', '#6366f1', '#14b8a6'];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          icon={<Plane className="w-6 h-6 text-blue-500" />}
          label="Total Trips"
          value={stats.totalTrips.toString()}
          color="bg-blue-50"
        />
        <StatCard
          icon={<Globe className="w-6 h-6 text-purple-500" />}
          label="Countries"
          value={stats.totalCountries.toString()}
          color="bg-purple-50"
        />
        <StatCard
          icon={<MapPin className="w-6 h-6 text-pink-500" />}
          label="Cities"
          value={stats.totalCities.toString()}
          color="bg-pink-50"
        />
        <StatCard
          icon={<Calendar className="w-6 h-6 text-orange-500" />}
          label="Days Traveled"
          value={stats.totalDays.toString()}
          color="bg-orange-50"
        />
        <StatCard
          icon={<DollarSign className="w-6 h-6 text-green-500" />}
          label="Total Budget"
          value={`$${stats.totalBudget.toLocaleString()}`}
          color="bg-green-50"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6 text-cyan-500" />}
          label="Avg Duration"
          value={`${stats.averageTripDuration.toFixed(1)} days`}
          color="bg-cyan-50"
        />
      </div>

      {/* Favorites */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-90">Favorite Destination</p>
          <p className="text-2xl font-bold mt-1">{stats.favoriteCountry || 'N/A'}</p>
        </div>
        <div className="bg-gradient-to-br from-pink-500 to-orange-500 text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-90">Favorite Travel Month</p>
          <p className="text-2xl font-bold mt-1">{stats.favoriteMonth || 'N/A'}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Country Distribution */}
        {countryData.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold mb-4">Top Countries</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={countryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {countryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Trips by Year */}
        {tripsByYear.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold mb-4">Travel Frequency by Year</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tripsByYear}>
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="trips" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Monthly Distribution */}
        {monthlyData.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold mb-4">Trips by Month</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="trips" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Budget Over Time */}
        {budgetByYear.length > 0 && budgetByYear.some(d => d.budget > 0) && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-semibold mb-4">Travel Budget by Year</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={budgetByYear}>
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="budget" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  return (
    <div className={`${color} rounded-lg p-4 flex flex-col items-center text-center`}>
      <div className="mb-2">{icon}</div>
      <p className="text-xs text-gray-600 mb-1">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}
