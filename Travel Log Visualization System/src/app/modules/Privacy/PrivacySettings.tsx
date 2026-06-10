import { PrivacySettings as PrivacySettingsType } from '../../types';
import { Shield, Eye, Image, Share2, BarChart3, Download, Trash2, Save } from 'lucide-react';
import { useState } from 'react';

interface PrivacySettingsProps {
  settings: PrivacySettingsType;
  onUpdate: (settings: PrivacySettingsType) => void;
  onExportData: () => void;
  onDeleteAllData: () => void;
}

export function PrivacySettings({ settings, onUpdate, onExportData, onDeleteAllData }: PrivacySettingsProps) {
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    onUpdate(localSettings);
  };

  const handleToggle = (key: keyof PrivacySettingsType) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleVisibilityChange = (value: 'public' | 'private' | 'friends') => {
    setLocalSettings(prev => ({
      ...prev,
      profileVisibility: value,
    }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-xl">Privacy & System Settings</h3>
          <p className="text-sm text-gray-600">Manage your data and privacy preferences</p>
        </div>
      </div>

      {/* Privacy Settings */}
      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        <h4 className="font-semibold text-lg mb-4">Privacy Controls</h4>

        {/* Profile Visibility */}
        <div>
          <label className="block font-medium mb-3">Profile Visibility</label>
          <div className="grid grid-cols-3 gap-3">
            {(['public', 'private', 'friends'] as const).map(option => (
              <button
                key={option}
                onClick={() => handleVisibilityChange(option)}
                className={`px-4 py-3 rounded-lg border-2 transition-all ${
                  localSettings.profileVisibility === option
                    ? 'border-blue-500 bg-blue-50 text-blue-700 font-semibold'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="capitalize">{option}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {localSettings.profileVisibility === 'public' && 'Anyone can view your profile and travel logs'}
            {localSettings.profileVisibility === 'private' && 'Only you can view your profile and travel logs'}
            {localSettings.profileVisibility === 'friends' && 'Only your friends can view your profile and travel logs'}
          </p>
        </div>

        {/* Toggle Settings */}
        <div className="space-y-4">
          <SettingToggle
            icon={<Eye className="w-5 h-5" />}
            label="Show Location Data"
            description="Display GPS coordinates and location pins on maps"
            checked={localSettings.showLocation}
            onChange={() => handleToggle('showLocation')}
          />

          <SettingToggle
            icon={<Image className="w-5 h-5" />}
            label="Show Photos"
            description="Display travel photos in your profile and timeline"
            checked={localSettings.showPhotos}
            onChange={() => handleToggle('showPhotos')}
          />

          <SettingToggle
            icon={<Share2 className="w-5 h-5" />}
            label="Data Sharing"
            description="Allow WanderLog to share anonymized data for improving the service"
            checked={localSettings.dataSharing}
            onChange={() => handleToggle('dataSharing')}
          />

          <SettingToggle
            icon={<BarChart3 className="w-5 h-5" />}
            label="Analytics"
            description="Enable analytics tracking to help us improve your experience"
            checked={localSettings.analyticsEnabled}
            onChange={() => handleToggle('analyticsEnabled')}
          />
        </div>

        <div className="pt-4 border-t">
          <button
            onClick={handleSave}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
        <h4 className="font-semibold text-lg mb-4">Data Management</h4>

        <div className="space-y-3">
          <button
            onClick={onExportData}
            className="w-full flex items-center justify-between px-4 py-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-left"
          >
            <div className="flex items-center space-x-3">
              <Download className="w-5 h-5 text-green-600" />
              <div>
                <p className="font-medium text-green-900">Export Your Data</p>
                <p className="text-xs text-green-700">Download all your travel logs and memories</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => {
              if (confirm('Are you sure you want to delete ALL your travel data? This action cannot be undone.')) {
                onDeleteAllData();
              }
            }}
            className="w-full flex items-center justify-between px-4 py-3 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors text-left"
          >
            <div className="flex items-center space-x-3">
              <Trash2 className="w-5 h-5 text-red-600" />
              <div>
                <p className="font-medium text-red-900">Delete All Data</p>
                <p className="text-xs text-red-700">Permanently remove all your travel logs and account data</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-1">Your Privacy Matters</p>
            <p className="text-blue-800">
              We take your privacy seriously. Your travel data is stored locally in your browser and never shared without your explicit consent.
              Review our privacy policy for more details on how we protect your information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SettingToggleProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}

function SettingToggle({ icon, label, description, checked, onChange }: SettingToggleProps) {
  return (
    <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
      <div className="flex items-start space-x-3 flex-1">
        <div className="text-gray-600 mt-0.5">{icon}</div>
        <div>
          <p className="font-medium text-gray-900">{label}</p>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
      </div>
      <button
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          checked ? 'bg-blue-500' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
