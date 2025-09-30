# ⚡ Quick Start Guide

Get up and running in **5 minutes**!

## 🎯 What You'll Build

A complete invoice generation system with:
- User authentication
- Client management  
- Professional PDF invoices
- Stripe payment integration
- First invoice FREE!

## 📦 Installation (3 Steps)

### Step 1: Setup Database (1 minute)

```bash
# Create MySQL database
mysql -u root -p
```

```sql
CREATE DATABASE invoice_generator;
EXIT;
```

### Step 2: Setup Backend (1 minute)

```bash
cd backend
npm install
copy .env.example .env
```

**Edit `.env` - Add your MySQL password:**
```env
DB_PASSWORD=YOUR_MYSQL_PASSWORD
JWT_SECRET=my_secret_key_123
STRIPE_SECRET_KEY=sk_test_51xxxxx  # Get from stripe.com
```

### Step 3: Setup Frontend (1 minute)

```bash
cd frontend
npm install
copy .env.example .env
```

**Edit `.env` - Add Stripe public key:**
```env
VITE_STRIPE_PUBLIC_KEY=pk_test_51xxxxx
```

## 🚀 Launch (1 Command)

From the root directory:

```bash
start-all.bat
```

This starts:
- ✅ Backend on `http://localhost:5000`
- ✅ Frontend on `http://localhost:3000`

## 🎮 First Use (2 Minutes)

### 1. Create Account
- Go to `http://localhost:3000`
- Click "Sign up for free"
- Enter: Name, Email, Password
- Click "Create Account"

### 2. Add a Client
- Click "Clients" in sidebar
- Click "+ Add Client"
- Enter: Name and Email (minimum)
- Click "Create Client"

### 3. Create First Invoice (FREE!)
- Click "Invoices" → "+ Create Invoice"
- Select your client
- Add item: Description, Quantity, Rate
- Click "Create Invoice"

### 4. Download PDF
- Click download icon next to invoice
- **First invoice downloads FREE!**

## 🧪 Test Payment (Optional)

### Upgrade to Premium ($5)
- Click "Upgrade to Premium"
- Click "Proceed to Payment"

**Use Stripe Test Card:**
```
Card: 4242 4242 4242 4242
Expiry: 12/34
CVC: 123
ZIP: 12345
```

Now you have **unlimited invoices**!

## 📁 Project Structure

```
freelancer-invoice-generator/
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── models/      # Database models
│   │   ├── controllers/ # Business logic
│   │   ├── routes/      # API endpoints
│   │   └── server.js    # Entry point
│   └── package.json
│
├── frontend/            # React + Vite
│   ├── src/
│   │   ├── pages/      # Route pages
│   │   ├── components/ # UI components
│   │   ├── store/      # Redux state
│   │   └── App.jsx     # Main app
│   └── package.json
│
├── start-all.bat       # Launch script
└── README.md           # Full documentation
```

## 🔥 Key Features

| Feature | Status |
|---------|--------|
| User Authentication | ✅ |
| Client Management | ✅ |
| Invoice Generation | ✅ |
| PDF Export | ✅ |
| Payment Integration | ✅ |
| Premium Templates | ✅ |
| Dashboard Analytics | ✅ |
| Responsive Design | ✅ |

## 🎯 Common Commands

```bash
# Start everything
start-all.bat

# Start backend only
cd backend && npm run dev

# Start frontend only
cd frontend && npm run dev

# Build for production
cd frontend && npm run build
```

## 🆘 Quick Fixes

**Can't connect to database?**
```bash
# Check MySQL is running
mysql -u root -p
```

**Port already in use?**
```bash
# Kill process on port 5000
npx kill-port 5000
```

**Module not found?**
```bash
# Reinstall dependencies
npm install
```

## 📚 Documentation

- **[README.md](README.md)** - Full documentation
- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Detailed setup
- **[FEATURES.md](FEATURES.md)** - Complete feature list

## 🎓 API Endpoints

```
POST   /api/auth/signup        # Register
POST   /api/auth/login         # Login
GET    /api/clients            # Get clients
POST   /api/clients            # Create client
GET    /api/invoices           # Get invoices
POST   /api/invoices           # Create invoice
GET    /api/invoices/:id/pdf   # Download PDF
POST   /api/payments/checkout  # Payment
```

## 💡 Pro Tips

1. **First invoice is FREE** - No payment needed
2. **Premium = $5 one-time** - Unlimited invoices forever
3. **Use Stripe test mode** - Safe testing with test cards
4. **Customize templates** - 5 beautiful designs (1 free, 4 premium)
5. **Track everything** - Full payment and invoice history

## 🎉 You're Ready!

Your invoice generator is now live and ready to use!

**Next Steps:**
- [ ] Customize your profile
- [ ] Add real clients
- [ ] Generate professional invoices
- [ ] Consider upgrading to premium
- [ ] Share with other freelancers!

## 💬 Need Help?

- 📖 Check [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed instructions
- 🐛 Found a bug? Open an issue
- 💡 Feature request? Let us know!

---

**Happy Invoicing! 🎊**

*From zero to professional invoices in 5 minutes*
