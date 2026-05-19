import React from 'react';
import { useSocket } from '../contexts/SocketContext';
import { 
  Cpu, 
  MemoryStick, 
  HardDrive, 
  Network, 
  Thermometer,
  Clock,
  Activity
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { systemMetrics, connected } = useSocket();

  if (!connected) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">
          <Network className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Connection Lost</h3>
        <p className="text-gray-500">Unable to connect to the server. Please check your connection.</p>
      </div>
    );
  }

  if (!systemMetrics) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-500">Loading system metrics...</p>
      </div>
    );
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          Last updated: {new Date(systemMetrics.timestamp).toLocaleTimeString()}
        </div>
      </div>

      {/* System Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* CPU Usage */}
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Cpu className="h-8 w-8 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">CPU Usage</p>
              <p className="text-2xl font-bold text-gray-900">{systemMetrics.cpu.usage}%</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${systemMetrics.cpu.usage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Memory Usage */}
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <MemoryStick className="h-8 w-8 text-green-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Memory Usage</p>
              <p className="text-2xl font-bold text-gray-900">{systemMetrics.memory.usage}%</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${systemMetrics.memory.usage}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {formatBytes(systemMetrics.memory.used)} / {formatBytes(systemMetrics.memory.total)}
            </p>
          </div>
        </div>

        {/* Disk Usage */}
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <HardDrive className="h-8 w-8 text-yellow-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Disk Usage</p>
              <p className="text-2xl font-bold text-gray-900">
                {systemMetrics.disk.filesystems[0]?.usage || 0}%
              </p>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${systemMetrics.disk.filesystems[0]?.usage || 0}%` }}
              ></div>
            </div>
            {systemMetrics.disk.filesystems[0] && (
              <p className="text-xs text-gray-500 mt-1">
                {formatBytes(systemMetrics.disk.filesystems[0].used)} / {formatBytes(systemMetrics.disk.filesystems[0].size)}
              </p>
            )}
          </div>
        </div>

        {/* Uptime */}
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-purple-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Uptime</p>
              <p className="text-lg font-bold text-gray-900">
                {formatUptime(systemMetrics.uptime.uptime)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Temperature and Network */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Thermometer className="h-6 w-6 text-red-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Temperature</h3>
          </div>
          {systemMetrics.temperature.main ? (
            <div>
              <p className="text-3xl font-bold text-gray-900">{systemMetrics.temperature.main}°C</p>
              <p className="text-sm text-gray-500">CPU Temperature</p>
              {systemMetrics.temperature.max && (
                <p className="text-xs text-gray-400 mt-1">Max: {systemMetrics.temperature.max}°C</p>
              )}
            </div>
          ) : (
            <p className="text-gray-500">Temperature data not available</p>
          )}
        </div>

        {/* Network Interfaces */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Network className="h-6 w-6 text-blue-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Network Interfaces</h3>
          </div>
          <div className="space-y-3">
            {systemMetrics.network.interfaces.slice(0, 3).map((iface, index) => (
              <div key={index} className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-900">{iface.iface}</p>
                  <p className="text-sm text-gray-500">{iface.ip4 || 'No IP'}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                    iface.operstate === 'up' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {iface.operstate}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Processes and Services */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Processes */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Activity className="h-6 w-6 text-green-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Top Processes</h3>
          </div>
          <div className="space-y-2">
            {systemMetrics.processes.top.slice(0, 5).map((process, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{process.name}</p>
                  <p className="text-xs text-gray-500">PID: {process.pid}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{process.cpu.toFixed(1)}%</p>
                  <p className="text-xs text-gray-500">{process.memory.toFixed(1)}% RAM</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Services */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Activity className="h-6 w-6 text-blue-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">System Services</h3>
          </div>
          <div className="mb-4">
            <p className="text-2xl font-bold text-gray-900">{systemMetrics.services.running}</p>
            <p className="text-sm text-gray-500">Services Running</p>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {systemMetrics.services.services.slice(0, 8).map((service, index) => (
              <div key={index} className="flex justify-between items-center">
                <p className="text-sm text-gray-900 truncate">{service.name.replace('.service', '')}</p>
                <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                  {service.active}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;