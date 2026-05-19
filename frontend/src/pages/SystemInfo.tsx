import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Server, Cpu, MemoryStick, HardDrive } from 'lucide-react';

interface SystemInfo {
  system: any;
  os: any;
  cpu: any;
  memory: any;
}

const SystemInfo: React.FC = () => {
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSystemInfo = async () => {
      try {
        const response = await axios.get('/api/system/info');
        setSystemInfo(response.data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to fetch system information');
      } finally {
        setLoading(false);
      }
    };

    fetchSystemInfo();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-500">Loading system information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">
          <Server className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
        <p className="text-gray-500">{error}</p>
      </div>
    );
  }

  if (!systemInfo) return null;

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">System Information</h1>

      {/* System Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Details */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Server className="h-6 w-6 text-blue-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">System</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Manufacturer:</span>
              <span className="font-medium">{systemInfo.system.manufacturer || 'Unknown'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Model:</span>
              <span className="font-medium">{systemInfo.system.model || 'Unknown'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Version:</span>
              <span className="font-medium">{systemInfo.system.version || 'Unknown'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Serial:</span>
              <span className="font-medium">{systemInfo.system.serial || 'Unknown'}</span>
            </div>
          </div>
        </div>

        {/* Operating System */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Server className="h-6 w-6 text-green-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Operating System</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Platform:</span>
              <span className="font-medium">{systemInfo.os.platform}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Distribution:</span>
              <span className="font-medium">{systemInfo.os.distro}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Release:</span>
              <span className="font-medium">{systemInfo.os.release}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Kernel:</span>
              <span className="font-medium">{systemInfo.os.kernel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Architecture:</span>
              <span className="font-medium">{systemInfo.os.arch}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Hostname:</span>
              <span className="font-medium">{systemInfo.os.hostname}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hardware Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CPU Information */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Cpu className="h-6 w-6 text-red-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Processor</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Manufacturer:</span>
              <span className="font-medium">{systemInfo.cpu.manufacturer}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Brand:</span>
              <span className="font-medium">{systemInfo.cpu.brand}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Speed:</span>
              <span className="font-medium">{systemInfo.cpu.speed} GHz</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Cores:</span>
              <span className="font-medium">{systemInfo.cpu.cores}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Physical Cores:</span>
              <span className="font-medium">{systemInfo.cpu.physicalCores}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Socket:</span>
              <span className="font-medium">{systemInfo.cpu.socket || 'Unknown'}</span>
            </div>
          </div>
        </div>

        {/* Memory Information */}
        <div className="card">
          <div className="flex items-center mb-4">
            <MemoryStick className="h-6 w-6 text-purple-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Memory</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Total:</span>
              <span className="font-medium">{formatBytes(systemInfo.memory.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Used:</span>
              <span className="font-medium">{formatBytes(systemInfo.memory.used)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Free:</span>
              <span className="font-medium">{formatBytes(systemInfo.memory.free)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Available:</span>
              <span className="font-medium">{formatBytes(systemInfo.memory.available)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Swap Total:</span>
              <span className="font-medium">{formatBytes(systemInfo.memory.swaptotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Swap Used:</span>
              <span className="font-medium">{formatBytes(systemInfo.memory.swapused)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* CPU Cache Information */}
      {systemInfo.cpu.cache && (
        <div className="card">
          <div className="flex items-center mb-4">
            <HardDrive className="h-6 w-6 text-yellow-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">CPU Cache</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{systemInfo.cpu.cache.l1d || 'N/A'}</p>
              <p className="text-sm text-gray-500">L1 Data Cache</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{systemInfo.cpu.cache.l1i || 'N/A'}</p>
              <p className="text-sm text-gray-500">L1 Instruction Cache</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{systemInfo.cpu.cache.l2 || 'N/A'}</p>
              <p className="text-sm text-gray-500">L2 Cache</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{systemInfo.cpu.cache.l3 || 'N/A'}</p>
              <p className="text-sm text-gray-500">L3 Cache</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemInfo;