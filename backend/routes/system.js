const express = require('express');
const MonitoringService = require('../services/monitoring');
const { requireAdmin } = require('../middleware/auth');
const { exec } = require('child_process');
const { promisify } = require('util');

const router = express.Router();
const execAsync = promisify(exec);
const monitoring = new MonitoringService();

// Get system metrics
router.get('/metrics', async (req, res) => {
  try {
    const metrics = await monitoring.getSystemMetrics();
    res.json(metrics);
  } catch (error) {
    console.error('Error getting system metrics:', error);
    res.status(500).json({ error: 'Failed to get system metrics' });
  }
});

// Execute system command (admin only)
router.post('/command', requireAdmin, async (req, res) => {
  try {
    const { command } = req.body;
    
    if (!command) {
      return res.status(400).json({ error: 'Command is required' });
    }

    // Whitelist of allowed commands for security
    const allowedCommands = [
      'systemctl status',
      'systemctl restart',
      'systemctl start',
      'systemctl stop',
      'df -h',
      'free -h',
      'ps aux',
      'top -bn1',
      'uptime',
      'whoami',
      'date'
    ];

    const isAllowed = allowedCommands.some(allowed => 
      command.startsWith(allowed)
    );

    if (!isAllowed) {
      return res.status(403).json({ error: 'Command not allowed' });
    }

    const { stdout, stderr } = await execAsync(command, {
      timeout: 10000 // 10 second timeout
    });

    res.json({
      command,
      stdout,
      stderr,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Command execution failed',
      message: error.message
    });
  }
});

// Get system information
router.get('/info', async (req, res) => {
  try {
    const si = require('systeminformation');
    
    const [system, osInfo, cpu, memory] = await Promise.all([
      si.system(),
      si.osInfo(),
      si.cpu(),
      si.mem()
    ]);

    res.json({
      system: {
        manufacturer: system.manufacturer,
        model: system.model,
        version: system.version,
        serial: system.serial,
        uuid: system.uuid
      },
      os: {
        platform: osInfo.platform,
        distro: osInfo.distro,
        release: osInfo.release,
        codename: osInfo.codename,
        kernel: osInfo.kernel,
        arch: osInfo.arch,
        hostname: osInfo.hostname
      },
      cpu: {
        manufacturer: cpu.manufacturer,
        brand: cpu.brand,
        vendor: cpu.vendor,
        family: cpu.family,
        model: cpu.model,
        stepping: cpu.stepping,
        revision: cpu.revision,
        voltage: cpu.voltage,
        speed: cpu.speed,
        speedMin: cpu.speedMin,
        speedMax: cpu.speedMax,
        cores: cpu.cores,
        physicalCores: cpu.physicalCores,
        processors: cpu.processors,
        socket: cpu.socket,
        cache: cpu.cache
      },
      memory: {
        total: memory.total,
        free: memory.free,
        used: memory.used,
        active: memory.active,
        available: memory.available,
        buffers: memory.buffers,
        cached: memory.cached,
        slab: memory.slab,
        buffcache: memory.buffcache,
        swaptotal: memory.swaptotal,
        swapused: memory.swapused,
        swapfree: memory.swapfree
      }
    });
  } catch (error) {
    console.error('Error getting system info:', error);
    res.status(500).json({ error: 'Failed to get system information' });
  }
});

module.exports = router;