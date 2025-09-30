# 🚀 Complete Setup Guide - Freelancer Invoice Generator

This guide will walk you through setting up the complete application from scratch.

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] **Node.js 16+** installed ([Download](https://nodejs.org/))
- [ ] **MySQL 8.0+** installed and running ([Download](https://dev.mysql.com/downloads/))
- [ ] **Git** installed ([Download](https://git-scm.com/))
- [ ] **Stripe Account** ([Sign up](https://stripe.com/)) for payment processing
- [ ] **Code Editor** (VS Code recommended)

## 🗄️ Step 1: Database Setup

### Option A: Using MySQL Workbench (Recommended)

1. Open MySQL Workbench
2. Connect to your local MySQL server
3. Open the file: `backend/src/scripts/setup-database.sql`
4. Execute the script (Ctrl+Shift+Enter)
5. Verify the database `invoice_generator` was created

### Option B: Using Command Line

```bash
# Login to MySQL
mysql -u root -p

# Run the setup script
source backend/src/scripts/setup-database.sql

# Verify database
SHOW DATABASES;
USE invoice_generator;
SHOW TABLES;
```

### Option C: Create Database Manually

```sql
CREATE DATABASE invoice_generator CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The tables will be created automatically when you start the backend server.

## 🔧 Step 2: Backend Setup

### 1. Navigate to backend directory

```bash
cd backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example file:
```bash
copy .env.example .env
```

Edit `.env` and update these values:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=invoice_generator
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD

# JWT Secret (Generate a random string)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Stripe Keys (Get from https://dashboard.stripe.com/test/apikeys)
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxx

# PayPal (Optional - for PayPal integration)
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
```

### 4. Start the backend server

**Option A: Using the startup script (Windows)**
```bash
start-dev.bat
```

**Option B: Using npm**
```bash
npm run dev
```

**Option C: Production mode**
```bash
npm start
```

### 5. Verify Backend is Running

Open browser and go to: `http://localhost:5000`

You should see:
```json
{
  "success": true,
  "message": "Freelancer Invoice Generator API",
  "version": "1.0.0"
}
```

## 🎨 Step 3: Frontend Setup

### 1. Open a NEW terminal and navigate to frontend

```bash
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example file:
```bash
copy .env.example .env
```

Edit `.env` and update:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxx
```

Get your Stripe Publishable Key from: https://dashboard.stripe.com/test/apikeys

### 4. Start the frontend server

**Option A: Using the startup script (Windows)**
```bash
start-dev.bat
```

**Option B: Using npm**
```bash
npm run dev
```

### 5. Verify Frontend is Running

Open browser and go to: `http://localhost:3000`

You should see the Login/Signup page.

## 🚀 Step 4: Quick Start (Both Servers)

Instead of starting servers individually, use the master script:

```bash
# From the root directory
start-all.bat
```

This will start both backend and frontend in separate windows.

## 🧪 Step 5: Testing the Application

### 1. Create an Account

1. Go to `http://localhost:3000`
2. Click "Sign up for free"
3. Fill in your details:
   - Name: Test User
   - Email: test@example.com
   - Password: test123
4. Click "Create Account"

### 2. Create Your First Client

1. Navigate to "Clients" from the sidebar
2. Click "Add Client"
3. Fill in client details:
   - Name: Acme Corporation
   - Email: contact@acme.com
   - Company: Acme Corp
4. Click "Create Client"

### 3. Generate Your First Invoice (FREE!)

1. Navigate to "Invoices"
2. Click "Create Invoice"
3. Select your client
4. Add invoice items:
   - Description: Web Development
   - Quantity: 40
   - Rate: 50
5. Set tax rate if needed
6. Click "Create Invoice"

✨ **Your first invoice is completely FREE!**

### 4. Download the PDF

1. From the invoices list, click the download icon
2. Your PDF will download automatically

### 5. Test Premium Features

1. Navigate to "Upgrade"
2. Review the premium features
3. Use Stripe test card:
   - Card Number: `4242 4242 4242 4242`
   - Expiry: Any future date
   - CVC: Any 3 digits
   - ZIP: Any 5 digits
4. Complete the upgrade
5. Now you have unlimited invoices!

## 🔑 Stripe Test Cards

For testing payments, use these test cards:

| Card Number | Description |
|-------------|-------------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 9995 | Decline |
| 4000 0027 6000 3184 | 3D Secure authentication required |

## 📝 Common Issues & Solutions

### Issue: "Cannot connect to database"

**Solution:**
1. Verify MySQL is running
2. Check database credentials in `.env`
3. Ensure database `invoice_generator` exists
4. Test connection: `mysql -u root -p`

### Issue: "Port 5000 already in use"

**Solution:**
1. Kill the process using port 5000
2. Or change PORT in backend `.env`
3. Update frontend `.env` with new backend URL

### Issue: "Module not found"

**Solution:**
```bash
# Backend
cd backend
npm install

# Frontend  
cd frontend
npm install
```

### Issue: "Stripe payment not working"

**Solution:**
1. Verify Stripe keys are correct
2. Check you're using test keys (starts with `sk_test_` and `pk_test_`)
3. Ensure both secret and publishable keys are from the same Stripe account

### Issue: "CORS errors"

**Solution:**
1. Verify backend is running on port 5000
2. Check FRONTEND_URL in backend `.env` matches frontend URL
3. Restart both servers

## 🔒 Security Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to a strong random string
- [ ] Use production Stripe keys
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Configure proper CORS origins
- [ ] Set strong database password
- [ ] Enable rate limiting
- [ ] Add monitoring and logging

## 📦 Building for Production

### Backend

```bash
cd backend
npm start
```

### Frontend

```bash
cd frontend
npm run build
```

The build output will be in `frontend/dist/`

## 🌐 Deployment Options

### Backend Deployment

**Recommended Platforms:**
- Heroku
- Railway
- DigitalOcean
- AWS EC2

### Frontend Deployment

**Recommended Platforms:**
- Vercel (Recommended)
- Netlify
- AWS S3 + CloudFront

### Database Hosting

**Recommended Options:**
- PlanetScale
- AWS RDS
- Railway MySQL
- Heroku ClearDB

## 📞 Need Help?

- Check the main [README.md](README.md)
- Open an issue on GitHub
- Email: support@invoicegenerator.com

## 🎉 You're All Set!

Your Freelancer Invoice Generator is now ready to use!

**What's Next?**
1. Customize your profile
2. Add your clients
3. Generate professional invoices
4. Consider upgrading to premium
5. Share with other freelancers!

---

**Made with ❤️ for freelancers worldwide**
