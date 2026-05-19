import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { 
  Container, 
  Play, 
  Square, 
  RotateCcw, 
  Eye, 
  Activity,
  Calendar,
  HardDrive
} from 'lucide-react';

interface ContainerInfo {
  id: string;
  name: string;
  image: string;
  state: string;
  status: string;
  ports: any[];
  created: number;
  stats: any;
}

const Containers: React.FC = () => {
  const [containers, setContainers] = useState<ContainerInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchContainers = async () => {
    try {
      const response = await axios.get('/api/docker/containers');
      setContainers(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch containers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContainers();
    const interval = setInterval(fetchContainers, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const handleContainerAction = async (containerId: string, action: string) => {
    if (user?.role !== 'admin') {
      alert('Admin access required');
      return;
    }

    setActionLoading(containerId);
    try {
      await axios.post(`/api/docker/containers/${containerId}/${action}`);
      await fetchContainers(); // Refresh the list
    } catch (err: any) {
      alert(err.response?.data?.error || `Failed to ${action} container`);
    } finally {
      setActionLoading(null);
    }
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  const getStateColor = (state: string) => {
    switch (state.toLowerCase()) {
      case 'running':
        return 'bg-green-100 text-green-800';
      case 'exited':
        return 'bg-red-100 text-red-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-500">Loading containers...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">
          <Container className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
        <p className="text-gray-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Docker Containers</h1>
        <button
          onClick={fetchContainers}
          className="btn btn-secondary"
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {/* Container Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center">
            <Container className="h-8 w-8 text-blue-500 mr-3" />
            <div>
              <p className="text-sm text-gray-500">Total</p>
              <p className="text-2xl font-bold text-gray-900">{containers.length}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm text-gray-500">Running</p>
              <p className="text-2xl font-bold text-gray-900">
                {containers.filter(c => c.state === 'running').length}
              </p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center">
            <Square className="h-8 w-8 text-red-500 mr-3" />
            <div>
              <p className="text-sm text-gray-500">Stopped</p>
              <p className="text-2xl font-bold text-gray-900">
                {containers.filter(c => c.state === 'exited').length}
              </p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center">
            <HardDrive className="h-8 w-8 text-purple-500 mr-3" />
            <div>
              <p className="text-sm text-gray-500">Images</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(containers.map(c => c.image)).size}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Containers List */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Container
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Image
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ports
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Resources
                </th>
                {user?.role === 'admin' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {containers.map((container) => (
                <tr key={container.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Container className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {container.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {container.id.substring(0, 12)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{container.image}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStateColor(container.state)}`}>
                      {container.state}
                    </span>
                    <div className="text-xs text-gray-500 mt-1">{container.status}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {container.ports.length > 0 ? (
                        container.ports.map((port, index) => (
                          <div key={index} className="text-xs">
                            {port.PublicPort ? `${port.PublicPort}:${port.PrivatePort}` : port.PrivatePort}
                          </div>
                        ))
                      ) : (
                        <span className="text-gray-400">No ports</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <Calendar className="h-4 w-4 mr-1" />
                      {formatDate(container.created)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {container.stats ? (
                      <div className="text-sm text-gray-900">
                        <div>CPU: {container.stats.cpu ? '~' : 'N/A'}</div>
                        <div>Memory: {container.stats.memory ? formatBytes(container.stats.memory.usage || 0) : 'N/A'}</div>
                      </div>
                    ) : (
                      <span className="text-gray-400">No stats</span>
                    )}
                  </td>
                  {user?.role === 'admin' && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        {container.state === 'running' ? (
                          <>
                            <button
                              onClick={() => handleContainerAction(container.id, 'stop')}
                              disabled={actionLoading === container.id}
                              className="text-red-600 hover:text-red-900 disabled:opacity-50"
                              title="Stop"
                            >
                              <Square className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleContainerAction(container.id, 'restart')}
                              disabled={actionLoading === container.id}
                              className="text-yellow-600 hover:text-yellow-900 disabled:opacity-50"
                              title="Restart"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleContainerAction(container.id, 'start')}
                            disabled={actionLoading === container.id}
                            className="text-green-600 hover:text-green-900 disabled:opacity-50"
                            title="Start"
                          >
                            <Play className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => {/* TODO: Implement logs modal */}}
                          className="text-blue-600 hover:text-blue-900"
                          title="View Logs"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Containers;