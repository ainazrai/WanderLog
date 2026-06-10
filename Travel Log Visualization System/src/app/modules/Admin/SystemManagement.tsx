import { BackupRecord } from '../../types';
import { Database, Download, Upload, Trash2, Check, X, Clock, HardDrive } from 'lucide-react';
import { format } from 'date-fns';

interface SystemManagementProps {
  backups: BackupRecord[];
  onCreateBackup: (type: 'full' | 'incremental') => void;
  onRestoreBackup: (id: string) => void;
  onDeleteBackup: (id: string) => void;
}

export function SystemManagement({
  backups,
  onCreateBackup,
  onRestoreBackup,
  onDeleteBackup,
}: SystemManagementProps) {
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const totalBackupSize = backups.reduce((sum, b) => sum + b.size, 0);
  const successfulBackups = backups.filter(b => b.status === 'completed').length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">System Management</h2>
        <p className="text-gray-600">Database backup, recovery, and maintenance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center space-x-3 mb-2">
            <Database className="w-5 h-5 text-blue-500" />
            <p className="text-sm text-gray-600">Total Backups</p>
          </div>
          <p className="text-2xl font-bold">{backups.length}</p>
          <p className="text-xs text-gray-500 mt-1">{successfulBackups} successful</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center space-x-3 mb-2">
            <HardDrive className="w-5 h-5 text-green-500" />
            <p className="text-sm text-gray-600">Total Size</p>
          </div>
          <p className="text-2xl font-bold">{formatBytes(totalBackupSize)}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="flex items-center space-x-3 mb-2">
            <Clock className="w-5 h-5 text-purple-500" />
            <p className="text-sm text-gray-600">Last Backup</p>
          </div>
          <p className="text-2xl font-bold">
            {backups.length > 0
              ? format(new Date(backups[0].date), 'MMM d')
              : 'Never'}
          </p>
          {backups.length > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              {format(new Date(backups[0].date), 'h:mm a')}
            </p>
          )}
        </div>
      </div>

      {/* Backup Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="font-semibold mb-4">Create New Backup</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => onCreateBackup('full')}
            className="p-6 border-2 border-blue-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Database className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold">Full Backup</h4>
                <p className="text-sm text-gray-600">Complete database backup</p>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Backs up all data including users, travels, journals, and media references.
              Recommended for weekly backups.
            </p>
          </button>

          <button
            onClick={() => onCreateBackup('incremental')}
            className="p-6 border-2 border-green-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all text-left"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Upload className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold">Incremental Backup</h4>
                <p className="text-sm text-gray-600">Only recent changes</p>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Backs up only data changed since the last backup. Faster and uses less storage.
              Recommended for daily backups.
            </p>
          </button>
        </div>
      </div>

      {/* Backup History */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h3 className="font-semibold">Backup History</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date & Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Size</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {backups.map(backup => (
                <tr key={backup.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      <p className="text-gray-900 font-medium">
                        {format(new Date(backup.date), 'MMM d, yyyy')}
                      </p>
                      <p className="text-gray-500">
                        {format(new Date(backup.date), 'h:mm a')}
                      </p>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      backup.type === 'full'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      <Database className="w-3 h-3 mr-1" />
                      {backup.type === 'full' ? 'Full' : 'Incremental'}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-900">{formatBytes(backup.size)}</span>
                  </td>

                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
                      backup.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : backup.status === 'failed'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {backup.status === 'completed' && <Check className="w-3 h-3" />}
                      {backup.status === 'failed' && <X className="w-3 h-3" />}
                      {backup.status === 'in-progress' && <Clock className="w-3 h-3" />}
                      <span className="capitalize">{backup.status}</span>
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      {backup.status === 'completed' && (
                        <>
                          <button
                            onClick={() => onRestoreBackup(backup.id)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Restore"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteBackup(backup.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {backups.length === 0 && (
          <div className="text-center py-12">
            <Database className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No backups yet</p>
            <p className="text-sm text-gray-400">Create your first backup to ensure data safety</p>
          </div>
        )}
      </div>

      {/* Maintenance */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="font-semibold mb-4">Database Maintenance</h3>
        <div className="space-y-3">
          <button className="w-full p-4 border rounded-lg hover:bg-gray-50 transition-colors text-left flex items-center justify-between">
            <div>
              <p className="font-medium">Optimize Database</p>
              <p className="text-sm text-gray-600">Clean up and optimize database tables</p>
            </div>
            <div className="text-blue-600">Run</div>
          </button>

          <button className="w-full p-4 border rounded-lg hover:bg-gray-50 transition-colors text-left flex items-center justify-between">
            <div>
              <p className="font-medium">Clear Cache</p>
              <p className="text-sm text-gray-600">Clear all cached data and temporary files</p>
            </div>
            <div className="text-blue-600">Clear</div>
          </button>

          <button className="w-full p-4 border rounded-lg hover:bg-gray-50 transition-colors text-left flex items-center justify-between">
            <div>
              <p className="font-medium">Verify Data Integrity</p>
              <p className="text-sm text-gray-600">Check for corrupted or missing data</p>
            </div>
            <div className="text-blue-600">Verify</div>
          </button>
        </div>
      </div>
    </div>
  );
}
