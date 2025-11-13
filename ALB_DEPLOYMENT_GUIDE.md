# TestRiser - AWS ALB Deployment Configuration Guide

## Overview
Your application is configured to deploy to AWS using an Application Load Balancer (ALB) setup.

**ALB URL:** `http://testrider-alb-339723652.us-east-2.elb.amazonaws.com`

## Architecture
```
Internet → ALB → Target Group → EC2 Instance(s) → Nginx → Frontend (3000) / Backend (5000)
```

## GitHub Secrets Configuration

To deploy via GitHub Actions, configure these secrets in your repository:

**Go to:** Repository → Settings → Secrets and variables → Actions → New repository secret

### Required Secrets:

```bash
# 1. AWS ALB URL (Application Load Balancer)
AWS_ALB_URL=http://testrider-alb-339723652.us-east-2.elb.amazonaws.com

# 2. EC2 Instance IP (for SSH deployment)
AWS_EC2_IP=<your-ec2-instance-private-or-public-ip>

# 3. EC2 SSH Username (typically 'ubuntu' for Ubuntu instances)
AWS_EC2_USERNAME=ubuntu

# 4. EC2 SSH Private Key (paste entire .pem file content)
AWS_EC2_PEM_KEY=<paste-your-pem-key-content-here>

# 5. Database Connection String (Supabase)
DATABASE_URL=postgresql://postgres.agcidjuvpuqfqnqshxma:Himanshu%40202%23@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres

# 6. JWT Secret Key
JWT_SECRET=c0b2f4b198a735c6a5f422d2daf451a5c3c6eadb9024eaa9209c166b595b80094d7aac732e2d2a248cea22a2e9336245b213ece3790a76fc30654c8b389b4073
```

## How Deployment Works

### 1. Frontend Build
- Builds Next.js with `NEXT_PUBLIC_API_URL` pointing to ALB
- API calls will go to: `http://testrider-alb-339723652.us-east-2.elb.amazonaws.com/api/*`

### 2. Backend Configuration
- CORS configured to allow requests from ALB URL
- Environment variables set with ALB URL for frontend/CORS

### 3. Deployment Flow
1. GitHub Actions detects changes on `main` branch
2. Builds frontend/backend
3. SSH into EC2 instance
4. Copies built files to EC2
5. Updates environment variables
6. Restarts PM2 services
7. Health checks via ALB

### 4. Health Checks
After deployment, GitHub Actions verifies:
- ✅ `GET /health` (Backend)
- ✅ `GET /` (Frontend)
- ✅ `GET /api-docs` (Swagger)

All checks go through the ALB.

## Manual Deployment

If you need to deploy manually without GitHub Actions:

### 1. SSH into EC2
```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_IP
```

### 2. Clone/Update Repository
```bash
cd ~/testriser
git pull origin main
```

### 3. Install Dependencies & Build
```bash
# Backend
cd backend
npm install
npm run build

# Frontend
cd ../frontend
NEXT_PUBLIC_API_URL=http://testrider-alb-339723652.us-east-2.elb.amazonaws.com npm install
NEXT_PUBLIC_API_URL=http://testrider-alb-339723652.us-east-2.elb.amazonaws.com npm run build
```

### 4. Update Environment Variables
```bash
# Backend .env
cat > backend/.env << 'EOF'
NODE_ENV=production
PORT=5000
DATABASE_URL=<your-database-url>
JWT_SECRET=<your-jwt-secret>
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://testrider-alb-339723652.us-east-2.elb.amazonaws.com
CORS_ORIGIN=http://testrider-alb-339723652.us-east-2.elb.amazonaws.com
EOF

# Frontend .env.local
cat > frontend/.env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://testrider-alb-339723652.us-east-2.elb.amazonaws.com
JWT_SECRET=<your-jwt-secret>
EOF
```

### 5. Restart Services
```bash
pm2 restart all
pm2 save
```

## ALB Configuration Requirements

Ensure your ALB is configured with:

### Target Group Settings:
- **Protocol:** HTTP
- **Port:** 80 (Nginx)
- **Health Check Path:** `/health`
- **Health Check Interval:** 30 seconds
- **Healthy Threshold:** 2
- **Unhealthy Threshold:** 3
- **Timeout:** 5 seconds

### ALB Listener Rules:
```
Port 80 (HTTP):
  - Forward to: testriser-target-group

Optional Port 443 (HTTPS):
  - SSL Certificate required
  - Forward to: testriser-target-group
```

### Security Group:
**ALB Security Group:**
- Inbound: Port 80 (0.0.0.0/0)
- Inbound: Port 443 (0.0.0.0/0) - if using HTTPS
- Outbound: All traffic

**EC2 Security Group:**
- Inbound: Port 80 from ALB security group
- Inbound: Port 3000 from ALB security group (optional)
- Inbound: Port 5000 from ALB security group (optional)
- Inbound: Port 22 from your IP (for SSH)
- Outbound: All traffic

## Nginx Configuration

Your Nginx is configured to handle:
- Frontend: All requests to `/` → `localhost:3000`
- Backend API: `/api/*` → `localhost:5000/api/*`
- Health Check: `/health` → `localhost:5000/health`
- API Docs: `/api-docs` → `localhost:5000/api-docs`

## Accessing Your Application

### Production (via ALB):
- **Frontend:** http://testrider-alb-339723652.us-east-2.elb.amazonaws.com
- **Backend API:** http://testrider-alb-339723652.us-east-2.elb.amazonaws.com/api
- **API Docs:** http://testrider-alb-339723652.us-east-2.elb.amazonaws.com/api-docs
- **Health Check:** http://testrider-alb-339723652.us-east-2.elb.amazonaws.com/health

### Direct EC2 Access (for debugging):
- **Frontend:** http://YOUR_EC2_IP:3000
- **Backend:** http://YOUR_EC2_IP:5000

## Troubleshooting

### 1. 502 Bad Gateway from ALB
```bash
# Check if Nginx is running
sudo systemctl status nginx

# Check if services are running
pm2 status

# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log
```

### 2. CORS Errors
- Verify `CORS_ORIGIN` in backend `.env` matches ALB URL
- Check backend logs: `pm2 logs testriser-backend`

### 3. Health Check Failing
```bash
# Test health endpoint directly on EC2
curl http://localhost:5000/health

# Test via Nginx
curl http://localhost/health

# Check from outside
curl http://YOUR_EC2_IP/health
```

### 4. Frontend Not Loading
```bash
# Check frontend logs
pm2 logs testriser-frontend

# Verify build exists
ls -la frontend/.next

# Restart frontend
pm2 restart testriser-frontend
```

## Next Steps

1. **Configure GitHub Secrets** (see above)
2. **Fix TypeScript Errors** in backend (buyer role references)
3. **Push to Main Branch** to trigger deployment
4. **Set up HTTPS:**
   - Request SSL certificate in AWS Certificate Manager
   - Add HTTPS listener to ALB (port 443)
   - Update `AWS_ALB_URL` to use `https://`
5. **Configure Custom Domain:**
   - Point DNS to ALB
   - Update environment variables with custom domain

## Monitoring

### CloudWatch (if configured):
- Log Group: `/testriser/application/backend`
- Log Group: `/testriser/application/frontend`
- Log Group: `/testriser/nginx/access`
- Log Group: `/testriser/nginx/error`

### PM2 Monitoring:
```bash
pm2 status
pm2 logs
pm2 monit
```

## Support

For issues:
1. Check GitHub Actions logs
2. SSH into EC2 and check `pm2 logs`
3. Check Nginx logs: `sudo tail -f /var/log/nginx/error.log`
4. Check ALB target health in AWS Console
