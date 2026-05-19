const express = require('express');
const Docker = require('dockerode');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
const docker = new Docker({ socketPath: '/var/run/docker.sock' });

// Get all containers
router.get('/containers', async (req, res) => {
  try {
    const containers = await docker.listContainers({ all: true });
    
    const containerInfo = await Promise.all(
      containers.map(async (containerInfo) => {
        const container = docker.getContainer(containerInfo.Id);
        const stats = await container.stats({ stream: false }).catch(() => null);
        
        return {
          id: containerInfo.Id,
          name: containerInfo.Names[0].replace('/', ''),
          image: containerInfo.Image,
          state: containerInfo.State,
          status: containerInfo.Status,
          ports: containerInfo.Ports,
          created: containerInfo.Created,
          stats: stats ? {
            cpu: stats.cpu_stats,
            memory: stats.memory_stats,
            networks: stats.networks
          } : null
        };
      })
    );

    res.json(containerInfo);
  } catch (error) {
    console.error('Error getting containers:', error);
    res.status(500).json({ error: 'Failed to get containers' });
  }
});

// Get container details
router.get('/containers/:id', async (req, res) => {
  try {
    const container = docker.getContainer(req.params.id);
    const info = await container.inspect();
    
    res.json(info);
  } catch (error) {
    console.error('Error getting container details:', error);
    res.status(500).json({ error: 'Failed to get container details' });
  }
});

// Start container (admin only)
router.post('/containers/:id/start', requireAdmin, async (req, res) => {
  try {
    const container = docker.getContainer(req.params.id);
    await container.start();
    
    res.json({ message: 'Container started successfully' });
  } catch (error) {
    console.error('Error starting container:', error);
    res.status(500).json({ error: 'Failed to start container' });
  }
});

// Stop container (admin only)
router.post('/containers/:id/stop', requireAdmin, async (req, res) => {
  try {
    const container = docker.getContainer(req.params.id);
    await container.stop();
    
    res.json({ message: 'Container stopped successfully' });
  } catch (error) {
    console.error('Error stopping container:', error);
    res.status(500).json({ error: 'Failed to stop container' });
  }
});

// Restart container (admin only)
router.post('/containers/:id/restart', requireAdmin, async (req, res) => {
  try {
    const container = docker.getContainer(req.params.id);
    await container.restart();
    
    res.json({ message: 'Container restarted successfully' });
  } catch (error) {
    console.error('Error restarting container:', error);
    res.status(500).json({ error: 'Failed to restart container' });
  }
});

// Get container logs
router.get('/containers/:id/logs', async (req, res) => {
  try {
    const container = docker.getContainer(req.params.id);
    const logs = await container.logs({
      stdout: true,
      stderr: true,
      tail: req.query.lines || 100,
      timestamps: true
    });
    
    res.json({ logs: logs.toString() });
  } catch (error) {
    console.error('Error getting container logs:', error);
    res.status(500).json({ error: 'Failed to get container logs' });
  }
});

// Get all images
router.get('/images', async (req, res) => {
  try {
    const images = await docker.listImages();
    
    const imageInfo = images.map(image => ({
      id: image.Id,
      tags: image.RepoTags,
      created: image.Created,
      size: image.Size,
      virtualSize: image.VirtualSize
    }));

    res.json(imageInfo);
  } catch (error) {
    console.error('Error getting images:', error);
    res.status(500).json({ error: 'Failed to get images' });
  }
});

// Get Docker system info
router.get('/info', async (req, res) => {
  try {
    const info = await docker.info();
    const version = await docker.version();
    
    res.json({
      info: {
        containers: info.Containers,
        containersRunning: info.ContainersRunning,
        containersPaused: info.ContainersPaused,
        containersStopped: info.ContainersStopped,
        images: info.Images,
        serverVersion: info.ServerVersion,
        storageDriver: info.Driver,
        totalMemory: info.MemTotal,
        operatingSystem: info.OperatingSystem,
        osType: info.OSType,
        architecture: info.Architecture,
        ncpu: info.NCPU,
        kernelVersion: info.KernelVersion
      },
      version
    });
  } catch (error) {
    console.error('Error getting Docker info:', error);
    res.status(500).json({ error: 'Failed to get Docker information' });
  }
});

module.exports = router;