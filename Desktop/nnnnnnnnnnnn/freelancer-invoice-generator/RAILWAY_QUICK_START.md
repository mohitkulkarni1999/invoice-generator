# ⚡ Railway Deployment - 5 Minute Quick Start

## **Before You Start**
- [ ] Have a GitHub account
- [ ] Have your code ready
- [ ] Get Stripe API keys from https://dashboard.stripe.com

---

## **Step 1: Push to GitHub (2 minutes)**

```bash
cd c:\Users\91827\Desktop\nnnnnnnnnnnn\freelancer-invoice-generator
git init
git add .
git commit -m "Ready for Railway"
git remote add origin https://github.com/YOUR_USERNAME/freelancer-invoice-generator.git
git push -u origin main
```

---

## **Step 2: Create Railway Project (1 minute)**

1. Go to https://railway.app
2. Sign up with GitHub
3. Click **"New Project"**
4. Click **"Deploy from GitHub repo"**
5. Select **freelancer-invoice-generator**

---

## **Step 3: Add MySQL Database (30 seconds)**

1. In Railway project, click **"+ New"**
2. Click **"Database"**
3. Select **"MySQL"**
4. Done! ✅

---

## **Step 4: Configure Backend (1 minute)**

1. Click on your GitHub repo service
2. **Settings** → Set **Root Directory** to: `backend`
3. **Variables** → Click **"+ New Variable"** and add:

**Copy-paste these (update values):**
```
NODE_ENV=production
PORT=5000
DB_HOST=${{MySQL.MYSQL_HOST}}
DB_PORT=${{MySQL.MYSQL_PORT}}
DB_NAME=${{MySQL.MYSQL_DATABASE}}
DB_USER=${{MySQL.MYSQL_USER}}
DB_PASSWORD=${{MySQL.MYSQL_PASSWORD}}
JWT_SECRET=your_long_random_secret_minimum_32_characters
JWT_EXPIRES_IN=7d
STRIPE_SECRET_KEY=sk_live_your_stripe_key
FRONTEND_URL=https://will-update-later.railway.app
BACKEND_URL=${{RAILWAY_PUBLIC_DOMAIN}}
PRICE_PER_INVOICE=150.00
PREMIUM_PLAN_PRICE=399.00
```

4. **Settings** → **Networking** → Click **"Generate Domain"**
5. **Copy the backend URL** (e.g., `backend-abc123.up.railway.app`)

---

## **Step 5: Configure Frontend (1 minute)**

1. Click **"+ New"** → **"GitHub Repo"** → Same repository
2. **Settings** → Set **Root Directory** to: `frontend`
3. **Variables** → Add these:

```
VITE_API_BASE_URL=https://YOUR_BACKEND_URL.railway.app/api
VITE_STRIPE_PUBLIC_KEY=pk_live_your_stripe_key
```

4. **Settings** → **Networking** → Click **"Generate Domain"**
5. **Copy the frontend URL**

---

## **Step 6: Update Backend (30 seconds)**

1. Go back to **Backend service**
2. **Variables** → Update `FRONTEND_URL` to your frontend URL
3. Service will auto-redeploy

---

## **Step 7: Test! (30 seconds)**

1. Open your frontend URL
2. Sign up / Login
3. Create an invoice
4. Done! 🎉

---

## **Your URLs**

Once deployed, save these:
- **Frontend**: `https://your-app.up.railway.app`
- **Backend**: `https://your-backend.up.railway.app`
- **Database**: Managed by Railway

---

## **Troubleshooting**

### Backend Won't Start?
- Check logs: Click service → **Deployments** → View logs
- Verify environment variables are set

### Frontend Can't Connect?
- Verify `VITE_API_BASE_URL` points to backend
- Check backend is running

### Database Connection Failed?
- Verify MySQL service is running
- Check `DB_HOST` uses `${{MySQL.MYSQL_HOST}}`

---

## **Cost**
- **Free Tier**: $5/month credits (enough for testing)
- **Paid**: ~$15-20/month for production

---

## **Next Steps**
1. Add custom domain
2. Set up Stripe webhooks
3. Monitor logs
4. Scale as needed

**Full guide**: See `RAILWAY_DEPLOYMENT.md`

---

**🚂 Deployed in 5 minutes!**
