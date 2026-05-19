# Home Server Dashboard

Sistem manajemen home server terintegrasi dengan monitoring real-time, manajemen container Docker, dan dashboard yang intuitif.

## Fitur Utama

- **Authentication & Authorization**: Login aman dengan JWT, role management (admin/user)
- **Real-time Monitoring**: CPU, RAM, disk, network, temperature, uptime
- **Docker Management**: Kelola container Docker (start/stop/restart)
- **System Information**: Informasi detail hardware dan OS
- **Dashboard Intuitif**: Interface modern dengan real-time updates

## Tech Stack

### Backend
- Node.js + Express.js
- PostgreSQL (database utama)
- Redis (session & caching)
- Socket.IO (real-time updates)
- Docker API integration
- System monitoring dengan `systeminformation`

### Frontend
- React + TypeScript
- Tailwind CSS untuk styling
- Socket.IO client untuk real-time data
- Recharts untuk visualisasi

### Infrastructure
- Docker & Docker Compose
- Nginx sebagai reverse proxy
- Multi-stage builds untuk optimasi

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (untuk development)

### Installation

1. **Clone repository**
```bash
git clone <repository-url>
cd home-server-dashboard
```

2. **Setup environment**
```bash
cp backend/.env.example backend/.env
# Edit backend/.env sesuai kebutuhan
```

3. **Development Mode**
```bash
# Install dependencies
npm run setup

# Start development servers
npm run dev
```

4. **Production Mode**
```bash
# Build dan jalankan dengan Docker
docker-compose up -d
```

### Default Access
- **URL**: http://localhost (production) atau http://localhost:3000 (development)
- **Username**: admin
- **Password**: admin123

## Struktur Project

```
├── backend/                 # API server
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── middleware/         # Auth & validation
│   └── database/           # Database setup
├── frontend/               # React dashboard
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   └── contexts/       # React contexts
├── nginx/                  # Reverse proxy config
└── docker-compose.yml      # Container orchestration
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/change-password` - Change password

### System Monitoring
- `GET /api/system/metrics` - Get system metrics
- `GET /api/system/info` - Get system information
- `POST /api/system/command` - Execute system command (admin only)

### Docker Management
- `GET /api/docker/containers` - List containers
- `POST /api/docker/containers/:id/start` - Start container
- `POST /api/docker/containers/:id/stop` - Stop container
- `POST /api/docker/containers/:id/restart` - Restart container

## Security Features

- JWT-based authentication
- Password hashing dengan bcrypt
- Rate limiting
- CORS protection
- Helmet security headers
- Command whitelist untuk system commands
- Role-based access control

## Monitoring Capabilities

- **CPU**: Usage per core, load average
- **Memory**: RAM usage, swap usage
- **Disk**: Filesystem usage, disk I/O
- **Network**: Interface status, traffic stats
- **Temperature**: CPU temperature monitoring
- **Processes**: Top processes by CPU/memory
- **Services**: Systemd services status

## Development

### Backend Development
```bash
cd backend
npm install
npm run dev
```

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

### Database Migration
```bash
cd backend
npm run migrate
```

## Production Deployment

1. **Configure environment variables**
2. **Setup SSL certificates** (optional)
3. **Run with Docker Compose**
```bash
docker-compose up -d
```

## Troubleshooting

### Common Issues

1. **Permission denied untuk Docker socket**
```bash
sudo usermod -aG docker $USER
# Logout dan login kembali
```

2. **Database connection error**
- Pastikan PostgreSQL container berjalan
- Check environment variables di `.env`

3. **Real-time monitoring tidak bekerja**
- Check Socket.IO connection
- Verify authentication token

## Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## License

MIT License - lihat file LICENSE untuk detail.

## Roadmap

- [ ] File manager integration
- [ ] Log viewer dengan filtering
- [ ] Backup & restore functionality
- [ ] Email notifications
- [ ] Multi-server support
- [ ] Custom dashboard widgets
- [ ] API rate limiting per user
- [ ] Audit logging