# 🏗️ Railway Deployment Architecture

## **System Architecture Diagram**

```
┌─────────────────────────────────────────────────────────────────┐
│                         RAILWAY CLOUD                            │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    Railway Project                       │   │
│  │                                                           │   │
│  │  ┌──────────────────┐      ┌──────────────────┐        │   │
│  │  │  Frontend Service │      │  Backend Service  │        │   │
│  │  │                   │      │                   │        │   │
│  │  │  React + Vite     │◄────►│  Node.js/Express │        │   │
│  │  │  Port: $PORT      │      │  Port: $PORT      │        │   │
│  │  │                   │      │                   │        │   │
│  │  │  Domain:          │      │  Domain:          │        │   │
│  │  │  *.railway.app    │      │  *.railway.app    │        │   │
│  │  └──────────────────┘      └──────────────────┘        │   │
│  │           │                          │                   │   │
│  │           │                          │                   │   │
│  │           │                          ▼                   │   │
│  │           │                  ┌──────────────────┐       │   │
│  │           │                  │  MySQL Database   │       │   │
│  │           │                  │                   │       │   │
│  │           │                  │  Port: 3306       │       │   │
│  │           │                  │  Storage: 10GB    │       │   │
│  │           │                  └──────────────────┘       │   │
│  │           │                                              │   │
│  └───────────┼──────────────────────────────────────────────┘   │
│              │                                                   │
└──────────────┼───────────────────────────────────────────────────┘
               │
               ▼
      ┌─────────────────┐
      │   End Users      │
      │   (Browser)      │
      └─────────────────┘
```

---

## **Service Communication Flow**

```
User Browser
     │
     │ HTTPS
     ▼
Frontend Service (React)
     │
     │ API Calls (HTTPS)
     │ /api/auth/*, /api/invoices/*, etc.
     ▼
Backend Service (Express)
     │
     │ Database Queries (MySQL Protocol)
     ▼
MySQL Database
     │
     │ Returns Data
     ▼
Backend Service
     │
     │ JSON Response
     ▼
Frontend Service
     │
     │ Rendered UI
     ▼
User Browser
```

---

## **External Integrations**

```
┌─────────────────────────────────────────────────────────┐
│                    Backend Service                       │
│                                                           │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐          │
│  │  Stripe  │◄───┤          │───►│  PayPal  │          │
│  │  Payment │    │ Express  │    │ Payment  │          │
│  │  Gateway │    │  API     │    │ Gateway  │          │
│  └──────────┘    └──────────┘    └──────────┘          │
│                        │                                 │
│                        ▼                                 │
│                  ┌──────────┐                           │
│                  │ PDFKit   │                           │
│                  │ Generator│                           │
│                  └──────────┘                           │
└─────────────────────────────────────────────────────────┘
```

---

## **Data Flow**

### **1. User Registration**
```
User Input → Frontend → POST /api/auth/signup → Backend → 
  → Hash Password (bcrypt) → Insert into MySQL → 
  → Generate JWT → Return Token → Frontend → Store in LocalStorage
```

### **2. Invoice Creation**
```
User Input → Frontend → POST /api/invoices → Backend → 
  → Verify JWT → Check Invoice Limit → 
  → Insert Invoice Data → Generate PDF (PDFKit) → 
  → Save PDF Path → Return Invoice → Frontend → Display Success
```

### **3. Payment Processing**
```
User Clicks Pay → Frontend → POST /api/payments/checkout → Backend → 
  → Create Stripe Session → Return Session ID → 
  → Frontend Redirect to Stripe → User Pays → 
  → Stripe Webhook → Backend → Update User Plan → 
  → Increment Invoice Count → Send Confirmation
```

---

## **Environment Variables Flow**

### **Frontend Environment**
```
.env
  ├── VITE_API_BASE_URL ────► Points to Backend Railway URL
  └── VITE_STRIPE_PUBLIC_KEY ► Used for Stripe.js initialization
```

### **Backend Environment**
```
.env
  ├── NODE_ENV ──────────────► production
  ├── PORT ──────────────────► $PORT (Railway auto-assigns)
  ├── DB_HOST ───────────────► ${{MySQL.MYSQL_HOST}}
  ├── DB_PORT ───────────────► ${{MySQL.MYSQL_PORT}}
  ├── DB_NAME ───────────────► ${{MySQL.MYSQL_DATABASE}}
  ├── DB_USER ───────────────► ${{MySQL.MYSQL_USER}}
  ├── DB_PASSWORD ───────────► ${{MySQL.MYSQL_PASSWORD}}
  ├── JWT_SECRET ────────────► Your secure secret key
  ├── STRIPE_SECRET_KEY ─────► sk_live_...
  ├── FRONTEND_URL ──────────► Frontend Railway URL (for CORS)
  └── BACKEND_URL ───────────► ${{RAILWAY_PUBLIC_DOMAIN}}
```

---

## **Database Schema**

```sql
┌─────────────────────────────────────────────────────────┐
│                     MySQL Database                       │
│                                                           │
│  ┌──────────┐      ┌──────────┐      ┌──────────┐      │
│  │  users   │      │ clients  │      │ invoices │      │
│  ├──────────┤      ├──────────┤      ├──────────┤      │
│  │ id (PK)  │◄─┐   │ id (PK)  │◄─┐   │ id (PK)  │      │
│  │ name     │  │   │ user_id  │  │   │ user_id  │      │
│  │ email    │  │   │ name     │  │   │ client_id│      │
│  │ password │  └───┤ email    │  │   │ number   │      │
│  │ plan_type│      │ company  │  │   │ total    │      │
│  └──────────┘      └──────────┘  │   │ status   │      │
│                                   │   │ pdf_url  │      │
│                                   └───┴──────────┘      │
│                                           │              │
│                                           │              │
│                                           ▼              │
│                      ┌────────────────────────┐         │
│                      │   invoice_items        │         │
│                      ├────────────────────────┤         │
│                      │ id (PK)                │         │
│                      │ invoice_id (FK)        │         │
│                      │ description            │         │
│                      │ quantity               │         │
│                      │ rate                   │         │
│                      └────────────────────────┘         │
│                                                          │
│  ┌──────────┐                                           │
│  │ payments │                                           │
│  ├──────────┤                                           │
│  │ id (PK)  │                                           │
│  │ user_id  │                                           │
│  │ amount   │                                           │
│  │ status   │                                           │
│  └──────────┘                                           │
└─────────────────────────────────────────────────────────┘
```

---

## **Deployment Pipeline**

```
┌────────────┐     ┌────────────┐     ┌────────────┐     ┌────────────┐
│   GitHub   │────►│  Railway   │────►│   Build    │────►│   Deploy   │
│   Commit   │     │  Detects   │     │  Process   │     │   Live     │
└────────────┘     └────────────┘     └────────────┘     └────────────┘
      │                    │                   │                  │
      │                    │                   │                  │
      ▼                    ▼                   ▼                  ▼
  Push Code        Webhook Trigger      npm install        Start Service
                                        npm run build
                                        (frontend only)
```

---

## **Scaling Strategy**

### **Vertical Scaling**
```
Railway allows increasing:
  ├── CPU allocation
  ├── Memory allocation
  └── Storage capacity
```

### **Horizontal Scaling**
```
Future considerations:
  ├── Add Redis for session storage
  ├── Add CDN for static assets (Cloudflare)
  ├── Add S3 for PDF storage (replace local storage)
  └── Add load balancer for multiple backend instances
```

---

## **Security Layers**

```
┌─────────────────────────────────────────────────────────┐
│                     Security Stack                       │
│                                                           │
│  Layer 1: Railway HTTPS (SSL/TLS)                        │
│  ├── Automatic SSL certificate                           │
│  └── Force HTTPS redirect                                │
│                                                           │
│  Layer 2: Backend Security Middleware                    │
│  ├── Helmet.js (security headers)                        │
│  ├── CORS (origin validation)                            │
│  ├── Rate Limiting (DDoS protection)                     │
│  └── Input Validation (Joi)                              │
│                                                           │
│  Layer 3: Authentication                                 │
│  ├── JWT tokens (7-day expiry)                           │
│  ├── bcrypt password hashing (10 rounds)                 │
│  └── Protected route middleware                          │
│                                                           │
│  Layer 4: Database Security                              │
│  ├── Sequelize ORM (SQL injection prevention)            │
│  ├── Private Railway network                             │
│  └── Encrypted connections                               │
│                                                           │
│  Layer 5: Payment Security                               │
│  ├── Stripe PCI compliance                               │
│  ├── No card data stored                                 │
│  └── Webhook signature verification                      │
└─────────────────────────────────────────────────────────┘
```

---

## **File Structure on Railway**

### **Backend Service**
```
/app
├── src/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Client.js
│   │   └── Invoice.js
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   └── server.js
├── invoices/        # Generated PDFs stored here
├── package.json
└── .env            # Environment variables (Railway managed)
```

### **Frontend Service**
```
/app
├── dist/           # Built files (after npm run build)
│   ├── index.html
│   ├── assets/
│   └── ...
├── src/
│   ├── components/
│   ├── pages/
│   └── ...
├── package.json
└── .env            # Environment variables (Railway managed)
```

---

## **Request/Response Example**

### **Create Invoice Request**
```javascript
// Frontend
POST https://backend-xyz.railway.app/api/invoices
Headers: {
  Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  Content-Type: "application/json"
}
Body: {
  clientId: 5,
  items: [
    { description: "Web Development", quantity: 10, rate: 50 }
  ],
  date: "2025-01-15",
  dueDate: "2025-02-15"
}

// Backend Processing
1. Verify JWT token
2. Check user's invoice limit
3. Calculate totals
4. Create invoice in MySQL
5. Generate PDF with PDFKit
6. Save PDF path
7. Return invoice data

// Response
Status: 201 Created
Body: {
  success: true,
  invoice: {
    id: 42,
    invoiceNumber: "INV-2025-0042",
    total: 500.00,
    pdfUrl: "/invoices/INV-2025-0042.pdf"
  }
}
```

---

## **Monitoring Dashboard**

```
Railway Dashboard Metrics:
  ├── CPU Usage (%)
  ├── Memory Usage (MB)
  ├── Network I/O (MB)
  ├── HTTP Request Count
  ├── HTTP Response Time (ms)
  ├── Error Rate (%)
  └── Deployment History
```

---

## **Cost Breakdown**

```
Monthly Cost Estimate (Railway):
  ├── Backend Service: $5-8
  ├── Frontend Service: $3-5
  ├── MySQL Database: $5-10
  ├── Bandwidth: $2-5
  └── Total: ~$15-28/month

Free Tier Credits: $5/month
Recommended: Pro Plan ($20/month) for production
```

---

## **Disaster Recovery**

```
Backup Strategy:
  ├── Database: Railway automatic backups (daily)
  ├── Code: GitHub repository
  ├── Environment: Railway project settings
  └── PDFs: Consider S3 backup for production

Recovery Steps:
  1. Restore database from Railway backup
  2. Redeploy from GitHub
  3. Reconfigure environment variables
  4. Test all functionality
  5. Update DNS if needed
```

---

**This architecture provides a scalable, secure, and maintainable deployment for your Freelancer Invoice Generator on Railway.**
