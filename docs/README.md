# Documentation Index

Complete documentation for SmartContact AI.

---

## Getting Started

### For New Users

1. **[Setup Guide](../SETUP.md)** - Complete setup guide
2. **[Setup Overview](./SETUP_OVERVIEW.md)** - What each script does

### For Developers

1. **[Development Guide](./DEVELOPMENT.md)** - Development workflow and best practices
2. **[Architecture](./ARCHITECTURE.md)** - System design and technical stack
3. **[Project Management](./PROJECT_MANAGEMENT.md)** - Task tracking and GitHub workflow

---

## Deployment & Operations

### First-Time Deployment

1. **[Deployment Guide](./DEPLOYMENT.md)** - Production deployment to AWS EC2
   - Prerequisites and requirements
   - First-time server setup
   - Automated CI/CD configuration
   - Manual deployment options

### Day-to-Day Operations

2. **[Operations Guide](./OPERATIONS.md)** - Managing production systems
   - PM2 process management
   - Nginx configuration
   - Monitoring and logging
   - Backups and maintenance

### Problem Solving

3. **[Troubleshooting Guide](./TROUBLESHOOTING.md)** - Common issues and solutions
   - Quick diagnostics
   - Common problems
   - Emergency procedures

---

## Documentation Overview

| Document                                      | Purpose                | Audience           |
| --------------------------------------------- | ---------------------- | ------------------ |
| [Setup Guide](../SETUP.md)                    | Complete setup guide   | Everyone           |
| [Setup Overview](./SETUP_OVERVIEW.md)         | What each script does  | Everyone           |
| [Architecture](./ARCHITECTURE.md)             | System design          | Developers, DevOps |
| [Development](./DEVELOPMENT.md)               | Dev workflow           | Developers         |
| [Project Management](./PROJECT_MANAGEMENT.md) | Task tracking & GitHub | Developers, Team   |
| [Deployment](./DEPLOYMENT.md)                 | Production setup       | DevOps             |
| [Operations](./OPERATIONS.md)                 | Production management  | DevOps             |
| [Troubleshooting](./TROUBLESHOOTING.md)       | Problem solving        | Everyone           |

---

## Quick Links

### Common Tasks

- **Local setup:** [Development Guide](./DEVELOPMENT.md#quick-start)
- **First deploy:** [Deployment Guide](./DEPLOYMENT.md#first-time-deployment)
- **Check logs:** [Operations Guide](./OPERATIONS.md#log-management)
- **Service restart:** [Operations Guide](./OPERATIONS.md#pm2-process-management)
- **Fix 502 error:** [Troubleshooting](./TROUBLESHOOTING.md#7-nginx-502-bad-gateway)
- **Database issues:** [Troubleshooting](./TROUBLESHOOTING.md#5-database-connection-failed)

### Reference

- **API Endpoints:** [Architecture](./ARCHITECTURE.md#api-endpoints)
- **Environment Variables:** [Development](./DEVELOPMENT.md#environment-variables)
- **Port Configuration:** [Architecture](./ARCHITECTURE.md#port-configuration)
- **Scripts Reference:** [Deployment](./DEPLOYMENT.md#scripts-reference)

---

## Getting Help

### Documentation

1. Check the relevant guide above
2. Search for your specific issue in [Troubleshooting](./TROUBLESHOOTING.md)
3. Review inline code comments

### Logs and Diagnostics

```bash
# Quick health check
curl http://localhost/health

# Check all services
pm2 status && sudo systemctl status nginx

# View recent logs
pm2 logs --lines 50
```

### Support

- GitHub Issues: Report bugs or feature requests
- GitHub Actions: View deployment logs
- Project README: [../README.md](../README.md)

---

**Last Updated:** 2025-11-04
