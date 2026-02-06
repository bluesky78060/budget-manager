# Budget Manager - Production Deployment Guide

This guide covers deploying the Budget Manager application in production using Docker.

## Prerequisites

- Docker and Docker Compose installed
- Domain name (optional, for HTTPS)
- SSL certificate (optional, for HTTPS)

## Quick Start

### 1. Clone and Configure

```bash
# Clone the repository
git clone <repository-url>
cd budget-manager

# Copy environment template
cp .env.example .env

# Generate secure secret
openssl rand -base64 32

# Edit .env with production values
nano .env
```

### 2. Configure Environment Variables

Edit `.env` with your production settings:

```env
# Database
DATABASE_URL="postgresql://budget_user:SECURE_PASSWORD@postgres:5432/budget_manager?schema=public"
POSTGRES_PASSWORD="SECURE_PASSWORD"

# NextAuth
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="<generated-secret-from-step-1>"

# Optional: AWS S3
# AWS_ACCESS_KEY_ID="..."
# AWS_SECRET_ACCESS_KEY="..."
# AWS_S3_BUCKET="..."
```

### 3. Build and Deploy

```bash
# Build and start services
docker-compose -f docker-compose.prod.yml up -d

# Check logs
docker-compose -f docker-compose.prod.yml logs -f

# Check health
curl http://localhost:3000/api/health
```

### 4. Run Database Migrations

Migrations run automatically on container startup, but you can run them manually:

```bash
docker-compose -f docker-compose.prod.yml exec app npx prisma migrate deploy
```

## Architecture

### Services

- **app**: Next.js application (Port 3000)
- **postgres**: PostgreSQL 16 database (Port 5432)

### Volumes

- `postgres_data`: Persistent database storage
- `./backups`: Database backup directory

### Networks

- `budget-network`: Bridge network for service communication

## Backup and Restore

### Database Backup

```bash
# Create backup
docker-compose -f docker-compose.prod.yml exec postgres pg_dump \
  -U budget_user -d budget_manager > backups/backup-$(date +%Y%m%d-%H%M%S).sql

# Or use the backup directory mount
docker-compose -f docker-compose.prod.yml exec postgres sh -c \
  'pg_dump -U budget_user -d budget_manager > /backups/backup-$(date +%Y%m%d-%H%M%S).sql'
```

### Database Restore

```bash
# Restore from backup
docker-compose -f docker-compose.prod.yml exec -T postgres psql \
  -U budget_user -d budget_manager < backups/backup-YYYYMMDD-HHMMSS.sql
```

## Monitoring

### Health Checks

The application includes health check endpoints:

- **Application**: `http://localhost:3000/api/health`
- **Database**: Automatic via Docker health check

```bash
# Check service status
docker-compose -f docker-compose.prod.yml ps

# View health check logs
docker inspect budget-manager-app --format='{{json .State.Health}}'
```

### Logs

```bash
# View all logs
docker-compose -f docker-compose.prod.yml logs -f

# View app logs only
docker-compose -f docker-compose.prod.yml logs -f app

# View database logs only
docker-compose -f docker-compose.prod.yml logs -f postgres
```

## Scaling and Performance

### Database Performance Tuning

The `docker-compose.prod.yml` includes optimized PostgreSQL settings:

- `max_connections`: 200
- `shared_buffers`: 256MB
- `effective_cache_size`: 1GB
- `work_mem`: 2621kB

Adjust these based on your server resources.

### Application Scaling

To run multiple app instances behind a load balancer:

```bash
docker-compose -f docker-compose.prod.yml up -d --scale app=3
```

Note: You'll need to configure a reverse proxy (Nginx) for load balancing.

## HTTPS Configuration (Optional)

### Using Nginx Reverse Proxy

1. Uncomment the nginx service in `docker-compose.prod.yml`
2. Create `nginx.conf`:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream app {
        server app:3000;
    }

    server {
        listen 80;
        server_name your-domain.com;

        location / {
            return 301 https://$host$request_uri;
        }
    }

    server {
        listen 443 ssl http2;
        server_name your-domain.com;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;

        location / {
            proxy_pass http://app;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
```

3. Place SSL certificates in `./ssl/` directory

## Troubleshooting

### Container Won't Start

```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs app

# Verify environment variables
docker-compose -f docker-compose.prod.yml exec app env | grep DATABASE_URL

# Restart services
docker-compose -f docker-compose.prod.yml restart
```

### Database Connection Issues

```bash
# Check database is running
docker-compose -f docker-compose.prod.yml exec postgres pg_isready -U budget_user

# Test connection from app container
docker-compose -f docker-compose.prod.yml exec app npx prisma db execute --stdin <<< "SELECT 1"

# Check network connectivity
docker network inspect budget-manager_budget-network
```

### Migration Failures

```bash
# Reset and reapply migrations
docker-compose -f docker-compose.prod.yml exec app npx prisma migrate reset --force
docker-compose -f docker-compose.prod.yml exec app npx prisma migrate deploy

# Check migration status
docker-compose -f docker-compose.prod.yml exec app npx prisma migrate status
```

## Maintenance

### Updating the Application

```bash
# Pull latest changes
git pull

# Rebuild and restart
docker-compose -f docker-compose.prod.yml up -d --build

# Run new migrations
docker-compose -f docker-compose.prod.yml exec app npx prisma migrate deploy
```

### Cleaning Up

```bash
# Stop all services
docker-compose -f docker-compose.prod.yml down

# Remove volumes (WARNING: This deletes all data!)
docker-compose -f docker-compose.prod.yml down -v

# Remove images
docker-compose -f docker-compose.prod.yml down --rmi all
```

## Security Best Practices

1. **Environment Variables**
   - Never commit `.env` to version control
   - Use strong, unique passwords
   - Rotate secrets regularly

2. **Database**
   - Use strong PostgreSQL passwords
   - Limit database access to app container only
   - Regular backups

3. **Application**
   - Keep dependencies updated
   - Enable HTTPS in production
   - Use security headers (already configured in `next.config.ts`)

4. **Docker**
   - Run containers as non-root user (already configured)
   - Keep base images updated
   - Scan images for vulnerabilities

## Cloud Deployment Options

### AWS ECS

See [AWS ECS Deployment Guide](./docs/aws-ecs-deployment.md)

### Google Cloud Run

See [Cloud Run Deployment Guide](./docs/cloud-run-deployment.md)

### DigitalOcean App Platform

See [DigitalOcean Deployment Guide](./docs/digitalocean-deployment.md)

## Support

For issues or questions:
- Check the [Troubleshooting](#troubleshooting) section
- Review application logs
- Check [GitHub Issues](https://github.com/yourusername/budget-manager/issues)

## License

[Your License Here]
