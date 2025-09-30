# 🚀 Railway Deployment - Quick Commands

## **Initial Setup Commands**

### 1. Push to GitHub
```bash
# Navigate to project directory
cd c:\Users\91827\Desktop\nnnnnnnnnnnn\freelancer-invoice-generator

# Initialize git (if not done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Ready for Railway deployment"

# Add remote (replace with your GitHub URL)
git remote add origin https://github.com/YOUR_USERNAME/freelancer-invoice-generator.git

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## **Railway CLI Setup (Optional but Recommended)**

### Install Railway CLI
```bash
# Windows (PowerShell)
npm install -g @railway/cli

# Or using iwr
iwr https://railway.app/install.ps1 | iex
```

### Login to Railway
```bash
railway login
```

### Link to Railway Project
```bash
# After creating project on Railway web dashboard
railway link

# Or create new project from CLI
railway init
```

---

## **Deploy Using Railway CLI**

### Deploy Backend
```bash
# Navigate to backend directory
cd backend

# Deploy to Railway
railway up

# View logs
railway logs
```

### Deploy Frontend
```bash
# Navigate to frontend directory
cd frontend

# Deploy to Railway
railway up

# View logs
railway logs
```

---

## **Environment Variables via CLI**

### Set Variables for Backend
```bash
cd backend
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=your_jwt_secret_here
railway variables set STRIPE_SECRET_KEY=sk_live_your_key
# ... add more as needed
```

### Set Variables for Frontend
```bash
cd frontend
railway variables set VITE_API_BASE_URL=https://your-backend.railway.app/api
railway variables set VITE_STRIPE_PUBLIC_KEY=pk_live_your_key
```

---

## **Database Commands**

### Connect to Railway MySQL
```bash
# Get connection string from Railway dashboard
railway variables

# Connect using MySQL client
mysql -h <host> -P <port> -u <user> -p<password> <database>
```

### Run Migrations (if needed)
```bash
cd backend
railway run npm run migrate
```

### View Database Variables
```bash
railway variables | grep MYSQL
```

---

## **Monitoring Commands**

### View Logs
```bash
# Backend logs
cd backend
railway logs

# Frontend logs
cd frontend
railway logs

# Follow logs in real-time
railway logs --follow
```

### View Status
```bash
railway status
```

### View All Services
```bash
railway list
```

---

## **Update & Redeploy**

### Deploy Latest Changes
```bash
# 1. Commit changes
git add .
git commit -m "Your commit message"
git push

# 2. Railway auto-deploys (if GitHub integration enabled)
# Or manually trigger:
railway up
```

### Force Redeploy
```bash
railway up --force
```

---

## **Useful Railway URLs**

### Open Services in Browser
```bash
# Open backend
railway open

# Open project dashboard
railway open --project
```

### Open Railway Dashboard
```bash
# Or visit directly
start https://railway.app/dashboard
```

---

## **Testing Endpoints After Deployment**

### Test Backend API
```bash
# Health check (if implemented)
curl https://your-backend.railway.app/api/health

# Test signup
curl -X POST https://your-backend.railway.app/api/auth/signup \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test User\",\"email\":\"test@example.com\",\"password\":\"Test123!\"}"

# Test login
curl -X POST https://your-backend.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"Test123!\"}"
```

### Test Frontend
```bash
# Open in browser
start https://your-frontend.railway.app
```

---

## **Troubleshooting Commands**

### Check Build Logs
```bash
railway logs --deployment
```

### Check Environment Variables
```bash
railway variables
```

### Restart Service
```bash
railway restart
```

### Delete and Redeploy
```bash
railway down
railway up
```

---

## **Database Backup Commands**

### Export Database
```bash
# Connect to Railway MySQL and export
mysqldump -h <host> -P <port> -u <user> -p<password> <database> > backup.sql
```

### Import Database
```bash
mysql -h <host> -P <port> -u <user> -p<password> <database> < backup.sql
```

---

## **Quick Reference Card**

| Command | Description |
|---------|-------------|
| `railway login` | Login to Railway |
| `railway init` | Initialize new project |
| `railway link` | Link to existing project |
| `railway up` | Deploy current directory |
| `railway logs` | View logs |
| `railway logs --follow` | Stream logs |
| `railway variables` | List all variables |
| `railway variables set KEY=VALUE` | Set variable |
| `railway status` | Check service status |
| `railway open` | Open service in browser |
| `railway restart` | Restart service |
| `railway down` | Stop service |

---

## **Environment Variables Template**

### Backend Variables (Railway Dashboard)
```env
NODE_ENV=production
PORT=5000
DB_HOST=${{MySQL.MYSQL_HOST}}
DB_PORT=${{MySQL.MYSQL_PORT}}
DB_NAME=${{MySQL.MYSQL_DATABASE}}
DB_USER=${{MySQL.MYSQL_USER}}
DB_PASSWORD=${{MySQL.MYSQL_PASSWORD}}
JWT_SECRET=your_32_char_or_more_secret_key_here
JWT_EXPIRES_IN=7d
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
FRONTEND_URL=https://your-frontend.railway.app
BACKEND_URL=${{RAILWAY_PUBLIC_DOMAIN}}
PRICE_PER_INVOICE=150.00
PREMIUM_PLAN_PRICE=399.00
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

### Frontend Variables (Railway Dashboard)
```env
VITE_API_BASE_URL=https://your-backend.railway.app/api
VITE_STRIPE_PUBLIC_KEY=pk_live_your_stripe_publishable_key
```

---

## **Post-Deployment Checklist**

```bash
# 1. Verify backend is running
curl https://your-backend.railway.app/api/health

# 2. Verify frontend is accessible
start https://your-frontend.railway.app

# 3. Check logs for errors
railway logs

# 4. Test user signup
# Visit frontend and create account

# 5. Test invoice creation
# Create a test invoice

# 6. Test payment flow
# Try payment with test card

# 7. Monitor Railway dashboard
start https://railway.app/dashboard
```

---

## **Support & Help**

### Railway Documentation
- **Docs**: https://docs.railway.app
- **Discord**: https://discord.gg/railway
- **Status**: https://status.railway.app

### Common Issues
1. **Build Failed**: Check `railway logs` for errors
2. **Environment Variables Missing**: Use `railway variables` to verify
3. **Database Connection Issues**: Verify MySQL service is running
4. **Port Issues**: Railway auto-assigns PORT, use `process.env.PORT`

---

**Happy Deploying! 🚂💨**
