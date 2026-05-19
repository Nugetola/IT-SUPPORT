# Deployment Guide

## Overview

This guide provides step-by-step instructions for deploying the IT Support Management System to production environments.

## Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database migrations tested
- [ ] SSL certificates ready
- [ ] Email service configured
- [ ] Backup strategy in place
- [ ] Monitoring set up
- [ ] Security audit completed
- [ ] Documentation updated
- [ ] Team trained

---

## Backend Deployment

### Option 1: Heroku Deployment

#### Prerequisites
- Heroku CLI installed
- Heroku account
- Git repository

#### Steps

1. **Create Heroku app**
```bash
heroku login
heroku create your-app-name
```

2. **Add PostgreSQL**
```bash
heroku addons:create heroku-postgresql:hobby-dev
```

3. **Set environment variables**
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_production_secret_key_min_32_chars
heroku config:set SMTP_HOST=smtp.gmail.com
heroku config:set SMTP_PORT=587
heroku config:set SMTP_USER=your-email@gmail.com
heroku config:set SMTP_PASSWORD=your-app-specific-password
heroku config:set CORS_ORIGIN=https://your-frontend-url.com
```

4. **Create Procfile** (in backend root)
```
web: node server.js
```

5. **Deploy**
```bash
git push heroku main
```

6. **Initialize database**
```bash
heroku run "psql $DATABASE_URL -f database/schema.sql"
heroku run "psql $DATABASE_URL -f database/seed.sql"
```

7. **View logs**
```bash
heroku logs --tail
```

### Option 2: AWS EC2 Deployment

#### Prerequisites
- AWS Account
- EC2 instance (Ubuntu 20.04+)
- Security groups configured
- Elastic IP (optional)

#### Steps

1. **SSH into instance**
```bash
ssh -i your-key.pem ubuntu@your-instance-ip
```

2. **Install dependencies**
```bash
sudo apt update
sudo apt install nodejs npm postgresql-client nginx

# Check versions
node --version
npm --version
```

3. **Clone repository**
```bash
git clone https://github.com/yourrepo/it-support.git
cd it-support/backend
```

4. **Install dependencies**
```bash
npm install --production
```

5. **Configure environment**
```bash
cp .env.example .env
# Edit .env with production values
sudo nano .env
```

6. **Setup PostgreSQL** (if not RDS)
```bash
sudo apt install postgresql postgresql-contrib
sudo -u postgres psql
CREATE DATABASE it_support_db;
CREATE USER support_user WITH PASSWORD 'strong_password';
GRANT ALL PRIVILEGES ON DATABASE it_support_db TO support_user;
```

7. **Initialize database**
```bash
psql -U support_user -d it_support_db -f database/schema.sql
psql -U support_user -d it_support_db -f database/seed.sql
```

8. **Setup PM2** (process manager)
```bash
npm install -g pm2
pm2 start server.js --name "it-support-api"
pm2 startup
pm2 save
```

9. **Configure Nginx as reverse proxy**
```bash
sudo nano /etc/nginx/sites-available/it-support
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

10. **Enable site**
```bash
sudo ln -s /etc/nginx/sites-available/it-support /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

11. **Setup SSL** (Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Option 3: DigitalOcean App Platform

1. **Connect repository** to DigitalOcean
2. **Configure environment variables**
3. **Add PostgreSQL database**
4. **Deploy**
5. **Run migrations** (via SSH or CLI)

---

## Frontend Deployment

### Option 1: Vercel Deployment (Recommended)

#### Prerequisites
- Vercel account
- GitHub/GitLab account
- Frontend repository

#### Steps

1. **Connect to Vercel**
   - Go to vercel.com
   - Click "Import Project"
   - Select your Git repository

2. **Configure Build Settings**
   - Framework: Create React App
   - Build Command: `npm run build`
   - Output Directory: `build`
   - Install Command: `npm install`

3. **Set Environment Variables**
   - REACT_APP_API_URL: `https://your-api-domain.com/api/v1`

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete

5. **Configure Domain**
   - Go to Settings > Domains
   - Add your custom domain
   - Update DNS records

### Option 2: Netlify Deployment

1. **Connect repository**
2. **Build settings**
   - Build command: `npm run build`
   - Publish directory: `build`

3. **Environment variables**
   - REACT_APP_API_URL

4. **Deploy**

### Option 3: AWS S3 + CloudFront

1. **Build application**
```bash
npm run build
```

2. **Create S3 bucket**
```bash
aws s3 mb s3://your-bucket-name
```

3. **Upload build files**
```bash
aws s3 sync build/ s3://your-bucket-name
```

4. **Create CloudFront distribution**
   - Set S3 bucket as origin
   - Configure SSL
   - Set cache behavior

5. **Setup routing**
   - Configure error document to index.html

---

## Database Backup & Recovery

### Automated Backups

**Heroku**
```bash
heroku pg:backups:schedule --at "02:00 UTC" -a your-app-name
```

**AWS**
Use RDS automated backups (7 days default)

**DigitalOcean**
Enable automated backups in database settings

### Manual Backup

```bash
# Dump database
pg_dump -U your_user -h localhost it_support_db > backup.sql

# Restore database
psql -U your_user -h localhost -d it_support_db < backup.sql
```

---

## Monitoring & Logging

### Backend Monitoring

1. **Uptime monitoring**
   - Set up monitoring service (Uptime Robot, etc.)
   - Configure alerts

2. **Error tracking**
   - Sentry integration (optional)
   - Email alerts on critical errors

3. **Performance monitoring**
   - New Relic or DataDog
   - Monitor response times

### Log Aggregation

Set up centralized logging:
- AWS CloudWatch
- ELK Stack
- Papertrail
- Loggly

---

## Security Hardening

### Environment Variables
- Never commit `.env` files
- Use strong JWT_SECRET (minimum 32 characters)
- Rotate secrets regularly
- Use different values per environment

### Database Security
- Enable SSL for database connections
- Use strong passwords
- Restrict database access
- Regular security updates

### Application Security
- Keep dependencies updated
- Run security audit: `npm audit`
- Enable CORS properly
- Implement rate limiting
- Use HTTPS everywhere

### SSL/TLS Certificate
- Generate for domain
- Auto-renewal setup
- Certificate monitoring

---

## Performance Optimization

### Backend
```bash
# Enable gzip compression
npm install compression

# Use production mode
NODE_ENV=production
```

### Frontend
- Minimize bundle size
- Enable caching headers
- CDN for static assets
- Image optimization

### Database
- Add appropriate indexes
- Regular VACUUM
- Connection pooling
- Query optimization

---

## Scaling

### Horizontal Scaling
- Load balancer (nginx, AWS LB)
- Multiple backend instances
- Session storage (Redis)

### Vertical Scaling
- Increase instance size
- More CPU/RAM
- Better database tier

### Caching Strategy
- Redis for sessions
- HTTP caching headers
- CDN for frontend

---

## Maintenance

### Regular Tasks

Daily
- Monitor error logs
- Check system health
- Verify backups

Weekly
- Review performance metrics
- Check for security updates
- Test disaster recovery

Monthly
- Database optimization
- Security audit
- Capacity planning

### Updates
```bash
# Backend
npm update
npm audit fix

# Frontend
npm update
```

---

## Rollback Procedure

### Heroku
```bash
heroku releases
heroku rollback v42
```

### AWS EC2
- Keep previous versions
- Use git tags/releases
- PM2 version management
- Database snapshots

---

## Support & Troubleshooting

### Common Issues

**502 Bad Gateway**
- Backend is down
- Check PM2: `pm2 list`
- Check logs: `pm2 logs`

**Database connection errors**
- Verify connection string
- Check firewall rules
- Ensure database is running

**High response times**
- Check database queries
- Monitor server resources
- Review logs for errors

### Contact Support
- support@oromiainsurance.com
- Create support ticket in system

---

## Checklist: Production Deployment

- [ ] Environment variables configured
- [ ] Database initialized with seed data
- [ ] SSL certificate configured
- [ ] Backups enabled
- [ ] Email service tested
- [ ] Monitoring set up
- [ ] Logging configured
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] File uploads working
- [ ] Notifications tested
- [ ] Performance baseline established
- [ ] Security audit completed
- [ ] Documentation updated
- [ ] Team trained on procedures

---

**Last Updated**: May 16, 2026
**Version**: 1.0.0
