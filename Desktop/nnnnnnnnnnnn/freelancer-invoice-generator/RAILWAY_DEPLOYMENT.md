# 🚂 Railway Deployment Guide - Complete Walkthrough

## 📌 Overview
This guide will deploy your Freelancer Invoice Generator on Railway with:
- **Backend Service** (Node.js/Express) on Railway
- **Frontend Service** (React/Vite) on Railway
- **MySQL Database** on Railway
- **Environment Variables** properly configured
- **Custom Domain** (optional)

---

## 🔧 **STEP 1: Push Your Code to GitHub**

### 1.1 Initialize Git (if not already done)
```bash
cd c:\Users\91827\Desktop\nnnnnnnnnnnn\freelancer-invoice-generator
git init
git add .
git commit -m "Initial commit for Railway deployment"
```

### 1.2 Create GitHub Repository
1. Go to https://github.com/new
2. Create a new repository named `freelancer-invoice-generator`
3. **DO NOT** initialize with README (you already have one)
4. Copy the repository URL

### 1.3 Push to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/freelancer-invoice-generator.git
git branch -M main
git push -u origin main
```

---

## 🚀 **STEP 2: Deploy on Railway**

### 2.1 Create Railway Account
1. Go to https://railway.app
2. Click **"Start a New Project"**
3. Sign up with **GitHub** (recommended for easy deployments)
4. Authorize Railway to access your repositories

### 2.2 Create New Project
1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Choose your `freelancer-invoice-generator` repository
4. Railway will detect your project

---

## 🗄️ **STEP 3: Add MySQL Database**

### 3.1 Add Database to Project
1. In your Railway project dashboard, click **"+ New"**
2. Select **"Database"**
3. Choose **"Add MySQL"**
4. Railway will provision a MySQL database

### 3.2 Get Database Credentials
1. Click on the **MySQL service**
2. Go to **"Variables"** tab
3. You'll see these automatically generated:
   - `MYSQL_URL` (full connection string)
   - `MYSQL_HOST`
   - `MYSQL_PORT`
   - `MYSQL_DATABASE`
   - `MYSQL_USER`
   - `MYSQL_PASSWORD`

**Note:** Save these for later use in backend configuration

---

## 🔨 **STEP 4: Deploy Backend Service**

### 4.1 Configure Backend Deployment
1. In Railway dashboard, click your GitHub repo service
2. Click **"Settings"**
3. Set **Root Directory** to: `backend`
4. Set **Start Command** to: `node src/server.js`
5. Click **"Deploy"**

### 4.2 Add Backend Environment Variables
1. Click on your backend service
2. Go to **"Variables"** tab
3. Click **"+ New Variable"** and add these:

```env
NODE_ENV=production
PORT=5000

# Database - Use Railway MySQL variables
DB_HOST=${{MySQL.MYSQL_HOST}}
DB_PORT=${{MySQL.MYSQL_PORT}}
DB_NAME=${{MySQL.MYSQL_DATABASE}}
DB_USER=${{MySQL.MYSQL_USER}}
DB_PASSWORD=${{MySQL.MYSQL_PASSWORD}}

# JWT Configuration
JWT_SECRET=your_super_secure_jwt_secret_min_32_characters_for_production
JWT_EXPIRES_IN=7d

# Stripe Configuration (Get from https://dashboard.stripe.com/apikeys)
STRIPE_SECRET_KEY=sk_live_YOUR_STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET

# PayPal (Optional)
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_MODE=live

# Frontend URL (Will update after frontend deployment)
FRONTEND_URL=https://your-frontend-app.railway.app

# Backend URL (Railway will auto-assign)
BACKEND_URL=${{RAILWAY_PUBLIC_DOMAIN}}

# Pricing (in your currency)
PRICE_PER_INVOICE=150.00
PREMIUM_PLAN_PRICE=399.00

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

### 4.3 Get Backend URL
1. Go to **"Settings"** tab
2. Click **"Generate Domain"** under **Networking**
3. Railway will generate URL like: `your-app-backend.up.railway.app`
4. **Copy this URL** - you'll need it for frontend

### 4.4 Verify Backend Deployment
1. Wait for deployment to complete (green checkmark)
2. Open the backend URL in browser
3. Should see a response or welcome message
4. Test health endpoint: `https://your-backend-url.railway.app/api/health` (if exists)

---

## 🎨 **STEP 5: Deploy Frontend Service**

### 5.1 Add Frontend as Separate Service
1. In Railway project, click **"+ New"**
2. Select **"GitHub Repo"**
3. Choose **same repository** again
4. Railway will create a new service

### 5.2 Configure Frontend Deployment
1. Click on the **new service**
2. Go to **"Settings"**
3. Set **Root Directory** to: `frontend`
4. Set **Build Command** to: `npm run build`
5. Set **Start Command** to: `npm run preview -- --host 0.0.0.0 --port $PORT`

### 5.3 Add Frontend Environment Variables
1. Go to **"Variables"** tab
2. Add these variables:

```env
VITE_API_BASE_URL=https://YOUR_BACKEND_URL.railway.app/api
VITE_STRIPE_PUBLIC_KEY=pk_live_YOUR_STRIPE_PUBLISHABLE_KEY
```

**Replace `YOUR_BACKEND_URL.railway.app` with actual backend URL from Step 4.3**

### 5.4 Generate Frontend Domain
1. Go to **"Settings"** tab
2. Click **"Generate Domain"** under **Networking**
3. Railway will generate: `your-frontend-app.up.railway.app`
4. **Copy this URL**

### 5.5 Update Backend FRONTEND_URL
1. Go back to **Backend service**
2. Go to **"Variables"** tab
3. **Update** `FRONTEND_URL` to your frontend Railway URL
4. Save changes (triggers backend redeploy)

---

## ✅ **STEP 6: Verify Complete Deployment**

### 6.1 Test Backend
```bash
# Health check
curl https://your-backend.railway.app/api/health

# Test signup (optional)
curl -X POST https://your-backend.railway.app/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"Test123!"}'
```

### 6.2 Test Frontend
1. Open `https://your-frontend.railway.app` in browser
2. Try to sign up / login
3. Create a test invoice
4. Verify all features work

### 6.3 Check Logs
1. Click on each service in Railway
2. Go to **"Deployments"** tab
3. Click latest deployment
4. View logs for any errors

---

## 🎯 **STEP 7: Database Initialization**

### 7.1 Connect to Railway MySQL
Railway's Sequelize ORM will auto-create tables on first run, but to manually verify:

1. Install MySQL client locally
2. Use connection string from Railway:
```bash
mysql -h <MYSQL_HOST> -P <MYSQL_PORT> -u <MYSQL_USER> -p<MYSQL_PASSWORD> <MYSQL_DATABASE>
```

### 7.2 Verify Tables Created
```sql
SHOW TABLES;
-- Should show: users, clients, invoices, invoice_items, payments
```

### 7.3 Check Table Structure
```sql
DESCRIBE users;
DESCRIBE invoices;
```

---

## 🔐 **STEP 8: Stripe Configuration**

### 8.1 Get Stripe Keys
1. Go to https://dashboard.stripe.com
2. Click **"Developers"** → **"API keys"**
3. Copy:
   - **Publishable key** (starts with `pk_live_` or `pk_test_`)
   - **Secret key** (starts with `sk_live_` or `sk_test_`)

### 8.2 Update Environment Variables
1. Update backend `STRIPE_SECRET_KEY`
2. Update frontend `VITE_STRIPE_PUBLIC_KEY`
3. Save and redeploy both services

### 8.3 Configure Stripe Webhooks
1. In Stripe Dashboard, go to **"Developers"** → **"Webhooks"**
2. Click **"Add endpoint"**
3. Enter URL: `https://your-backend.railway.app/api/payments/webhook`
4. Select events: `checkout.session.completed`, `payment_intent.succeeded`
5. Copy **Signing secret** (starts with `whsec_`)
6. Update backend variable `STRIPE_WEBHOOK_SECRET`

---

## 🌐 **STEP 9: Custom Domain (Optional)**

### 9.1 Add Custom Domain to Frontend
1. Go to Frontend service → **"Settings"**
2. Under **Networking**, click **"Custom Domain"**
3. Enter your domain: `invoice.yourdomain.com`
4. Railway provides DNS records

### 9.2 Update DNS Records
1. Go to your domain provider (GoDaddy, Namecheap, etc.)
2. Add CNAME record:
   - **Name**: `invoice` (or `@` for root)
   - **Value**: `your-frontend.up.railway.app`
   - **TTL**: 3600

### 9.3 Add Custom Domain to Backend
1. Go to Backend service → **"Settings"**
2. Add domain: `api.yourdomain.com`
3. Update DNS with provided CNAME

### 9.4 Update Environment Variables
1. Update backend `FRONTEND_URL` to `https://invoice.yourdomain.com`
2. Update frontend `VITE_API_BASE_URL` to `https://api.yourdomain.com/api`

---

## 🔍 **STEP 10: Monitoring & Maintenance**

### 10.1 View Logs
1. Click on any service
2. Go to **"Deployments"** → Latest deployment
3. View real-time logs

### 10.2 Monitor Metrics
1. Railway dashboard shows:
   - CPU usage
   - Memory usage
   - Network traffic
   - Request metrics

### 10.3 Set Up Alerts
1. Go to Project **"Settings"**
2. Add notification webhooks (Slack, Discord, etc.)
3. Get alerts on deployment failures

### 10.4 Database Backups
1. Click on MySQL service
2. Go to **"Data"** tab
3. Enable automatic backups (recommended)

---

## 🛠️ **STEP 11: Troubleshooting**

### Issue 1: Backend Not Connecting to Database
**Solution:**
- Verify database variables are using Railway references: `${{MySQL.MYSQL_HOST}}`
- Check if MySQL service is running
- View backend logs for connection errors

### Issue 2: CORS Errors
**Solution:**
- Ensure `FRONTEND_URL` in backend matches actual frontend URL
- Check CORS configuration in `backend/src/server.js`
- Update to include Railway domains

### Issue 3: Frontend Can't Reach Backend
**Solution:**
- Verify `VITE_API_BASE_URL` points to correct backend URL
- Ensure backend domain is generated and active
- Check if backend is deployed and healthy

### Issue 4: Stripe Payments Not Working
**Solution:**
- Verify Stripe keys are correct (live vs test)
- Check webhook endpoint is accessible
- Verify webhook signing secret matches

### Issue 5: File Upload Issues
**Solution:**
- Railway has ephemeral filesystem
- Consider using S3/Cloudinary for production file storage
- Update backend to use cloud storage

---

## 💰 **STEP 12: Pricing & Limits**

### Railway Free Tier
- **$5/month in credits** for free
- **500 hours** execution time
- Perfect for testing and small projects

### Railway Pro Plan
- **$20/month**
- Includes $5 usage credits
- Better for production apps
- Priority support

### Resource Usage Estimates
- **Backend**: ~$3-5/month
- **Frontend**: ~$3-5/month
- **MySQL**: ~$5-10/month
- **Total**: ~$11-20/month for production

---

## 📚 **Quick Reference**

### Railway CLI (Optional Advanced Tool)
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link project
railway link

# View logs
railway logs

# Add environment variable
railway variables set KEY=VALUE

# Open in browser
railway open
```

### Important URLs
- **Railway Dashboard**: https://railway.app/dashboard
- **Railway Docs**: https://docs.railway.app
- **Stripe Dashboard**: https://dashboard.stripe.com
- **GitHub Repo**: https://github.com/YOUR_USERNAME/freelancer-invoice-generator

---

## ✅ **Deployment Checklist**

- [ ] Code pushed to GitHub
- [ ] Railway project created
- [ ] MySQL database added
- [ ] Backend service deployed with correct root directory
- [ ] Backend environment variables configured
- [ ] Backend domain generated
- [ ] Frontend service deployed with correct root directory
- [ ] Frontend environment variables configured
- [ ] Frontend domain generated
- [ ] Backend FRONTEND_URL updated
- [ ] Database tables created automatically
- [ ] Stripe keys configured
- [ ] Stripe webhooks configured
- [ ] Test signup/login working
- [ ] Test invoice creation working
- [ ] Test payment flow working
- [ ] Custom domain configured (optional)
- [ ] Monitoring set up

---

## 🎉 **Success!**

Your Freelancer Invoice Generator is now live on Railway! 🚀

**Next Steps:**
1. Share your app URL with users
2. Monitor performance and logs
3. Set up regular database backups
4. Consider upgrading to Railway Pro for production
5. Add custom domain for professional look

**Support:**
- Railway Discord: https://discord.gg/railway
- Railway Docs: https://docs.railway.app
- GitHub Issues: Your repo issues page

---

**Built with 💙 on Railway**
