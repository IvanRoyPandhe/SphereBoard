const si = require('systeminformation');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

class MonitoringService {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 1000; // 1 second cache
  }

  async getSystemMetrics() {
    const cacheKey = 'system-metrics';
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    try {
      const [
        cpu,
        memory,
        disk,
        network,
        temperature,
        uptime,
        processes,
        services
      ] = await Promise.all([
        this.getCPUInfo(),
        this.getMemoryInfo(),
        this.getDiskInfo(),
        this.getNetworkInfo(),
        this.getTemperature(),
        this.getUptime(),
        this.getProcesses(),
        this.getServices()
      ]);

      const data = {
        timestamp: new Date().toISOString(),
        cpu,
        memory,
        disk,
        network,
        temperature,
        uptime,
        processes,
        services
      };

      this.cache.set(cacheKey, {
        data,
        timestamp: Date.now()
      });

      return data;
    } catch (error) {
      console.error('Error getting system metrics:', error);
      throw error;
    }
  }

  async getCPUInfo() {
    const [cpuLoad, cpuInfo] = await Promise.all([
      si.currentLoad(),
      si.cpu()
    ]);

    return {
      usage: Math.round(cpuLoad.currentLoad),
      cores: cpuLoad.cpus.map(core => ({
        load: Math.round(core.load)
      })),
      info: {
        manufacturer: cpuInfo.manufacturer,
        brand: cpuInfo.brand,
        speed: cpuInfo.speed,
        cores: cpuInfo.cores,
        physicalCores: cpuInfo.physicalCores
      }
    };
  }

  async getMemoryInfo() {
    const memory = await si.mem();
    
    return {
      total: memory.total,
      used: memory.used,
      free: memory.free,
      available: memory.available,
      usage: Math.round((memory.used / memory.total) * 100),
      swap: {
        total: memory.swaptotal,
        used: memory.swapused,
        free: memory.swapfree
      }
    };
  }

  async getDiskInfo() {
    const [diskLayout, fsSize] = await Promise.all([
      si.diskLayout(),
      si.fsSize()
    ]);

    return {
      disks: diskLayout.map(disk => ({
        device: disk.device,
        type: disk.type,
        name: disk.name,
        size: disk.size,
        temperature: disk.temperature
      })),
      filesystems: fsSize.map(fs => ({
        fs: fs.fs,
        type: fs.type,
        size: fs.size,
        used: fs.used,
        available: fs.available,
        usage: Math.round(fs.use),
        mount: fs.mount
      }))
    };
  }

  async getNetworkInfo() {
    const [interfaces, stats] = await Promise.all([
      si.networkInterfaces(),
      si.networkStats()
    ]);

    return {
      interfaces: interfaces.map(iface => ({
        iface: iface.iface,
        ip4: iface.ip4,
        ip6: iface.ip6,
        mac: iface.mac,
        internal: iface.internal,
        operstate: iface.operstate,
        type: iface.type,
        speed: iface.speed
      })),
      stats: stats.map(stat => ({
        iface: stat.iface,
        operstate: stat.operstate,
        rx_bytes: stat.rx_bytes,
        tx_bytes: stat.tx_bytes,
        rx_sec: stat.rx_sec,
        tx_sec: stat.tx_sec
      }))
    };
  }

  async getTemperature() {
    try {
      const temp = await si.cpuTemperature();
      return {
        main: temp.main,
        cores: temp.cores,
        max: temp.max
      };
    } catch (error) {
      return { main: null, cores: [], max: null };
    }
  }

  async getUptime() {
    const uptime = await si.time();
    return {
      uptime: uptime.uptime,
      timezone: uptime.timezone,
      timezoneName: uptime.timezoneName
    };
  }

  async getProcesses() {
    const processes = await si.processes();
    
    // Get top 10 processes by CPU usage
    const topProcesses = processes.list
      .sort((a, b) => b.pcpu - a.pcpu)
      .slice(0, 10)
      .map(proc => ({
        pid: proc.pid,
        name: proc.name,
        cpu: proc.pcpu,
        memory: proc.pmem,
        command: proc.command
      }));

    return {
      all: processes.all,
      running: processes.running,
      blocked: processes.blocked,
      sleeping: processes.sleeping,
      top: topProcesses
    };
  }

  async getServices() {
    try {
      // Get systemd services status
      const { stdout } = await execAsync('systemctl list-units --type=service --state=running --no-pager --no-legend');
      const runningServices = stdout.trim().split('\n')
        .filter(line => line.trim())
        .map(line => {
          const parts = line.trim().split(/\s+/);
          return {
            name: parts[0],
            load: parts[1],
            active: parts[2],
            sub: parts[3],
            description: parts.slice(4).join(' ')
          };
        });

      return {
        running: runningServices.length,
        services: runningServices.slice(0, 20) // Top 20 services
      };
    } catch (error) {
      return {
        running: 0,
        services: []
      };
    }
  }
}

module.exports = MonitoringService;