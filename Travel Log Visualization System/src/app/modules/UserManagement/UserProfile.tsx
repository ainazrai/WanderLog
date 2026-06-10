import { User } from '../../types';
import { User as UserIcon, Mail, Calendar, Edit2, LogOut } from 'lucide-react';
import { format } from 'date-fns';

interface UserProfileProps {
  user: User;
  onEdit: () => void;
  onLogout: () => void;
}

export function UserProfile({ user, onEdit, onLogout }: UserProfileProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <UserIcon className="w-12 h-12 text-white" />
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
              <div className="flex items-center space-x-2 text-gray-600 mt-1">
                <Mail className="w-4 h-4" />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600 mt-1">
                <Calendar className="w-4 h-4" />
                <span>Joined {format(new Date(user.joinDate), 'MMMM yyyy')}</span>
              </div>
            </div>
          </div>
          <button
            onClick={onEdit}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        </div>

        {user.bio && (
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-2">Bio</h3>
            <p className="text-gray-700">{user.bio}</p>
          </div>
        )}
      </div>

      {/* Preferences */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="font-semibold text-lg mb-4">Preferences</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Theme</p>
            <p className="font-medium capitalize">{user.preferences.theme}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Units</p>
            <p className="font-medium capitalize">{user.preferences.units}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Language</p>
            <p className="font-medium">{user.preferences.language}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Notifications</p>
            <p className="font-medium">{user.preferences.notifications ? 'Enabled' : 'Disabled'}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="font-semibold text-lg mb-4">Account Actions</h3>
        <button
          onClick={onLogout}
          className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
