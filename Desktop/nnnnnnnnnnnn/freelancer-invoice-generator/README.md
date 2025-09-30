# 📄 Freelancer Invoice Generator

A production-ready, full-stack invoice generation application designed for freelancers. Built with Node.js, Express, MySQL, and React with enterprise-grade features including JWT authentication, PDF generation, and Stripe payment integration.

![Tech Stack](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## ✨ Features

### 🎯 Core Functionality
- **Professional Invoice Generation** - Create beautiful, ATS-optimized invoices in seconds
- **Client Management** - Comprehensive client database with full CRUD operations
- **PDF Export** - Multiple premium templates for invoice generation
- **Smart Pricing** - First invoice free, flexible payment options thereafter

### 💳 Monetization
- **Free Tier** - First invoice completely free
- **Pay-per-Invoice** - $2.00 per invoice for additional invoices
- **Premium Plan** - $5.00 one-time payment for unlimited invoices
- **Stripe Integration** - Secure payment processing
- **PayPal Support** - Alternative payment method

### 🔐 Security & Authentication
- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt encryption for user passwords
- **Protected Routes** - Backend and frontend route protection
- **Input Validation** - Joi validation on all endpoints
- **Rate Limiting** - DDoS protection with express-rate-limit

### 📊 Business Features
- **Dashboard Analytics** - Real-time statistics and insights
- **Invoice Tracking** - Status management (draft, sent, paid, overdue)
- **Payment History** - Complete transaction records
- **Search & Filter** - Advanced query capabilities
- **Pagination** - Efficient data loading

## 🏗️ Architecture

### Backend (Node.js + Express)
```
backend/
├── src/
│   ├── config/         # Database configuration
│   ├── models/         # Sequelize models
│   ├── controllers/    # Business logic
│   ├── middleware/     # Auth, validation, error handling
│   ├── routes/         # API routes
│   ├── utils/          # PDF generator, helpers
│   └── server.js       # Application entry point
├── invoices/           # Generated PDF storage
├── package.json
└── .env
```

### Frontend (React + Vite)
```
frontend/
├── src/
│   ├── components/     # Reusable components
│   ├── pages/          # Route pages
│   ├── store/          # Redux state management
│   ├── services/       # API service layer
│   ├── utils/          # Axios configuration
│   ├── App.jsx         # Main app component
│   └── main.jsx        # Entry point
├── package.json
└── vite.config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm
- MySQL 8.0+
- Stripe account (for payments)
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd freelancer-invoice-generator
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
NODE_ENV=development
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=invoice_generator
DB_USER=root
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRES_IN=7d

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key

# URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000

# Pricing
PRICE_PER_INVOICE=2.00
PREMIUM_PLAN_PRICE=5.00
```

Create MySQL database:
```sql
CREATE DATABASE invoice_generator CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Start backend:
```bash
npm run dev
```

The server will start on `http://localhost:5000` and automatically create database tables.

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create `.env` file:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=pk_test_your_stripe_publishable_key
```

Start frontend:
```bash
npm run dev
```

The application will open at `http://localhost:3000`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Clients
- `GET /api/clients` - Get all clients (protected)
- `GET /api/clients/:id` - Get single client (protected)
- `POST /api/clients` - Create client (protected)
- `PUT /api/clients/:id` - Update client (protected)
- `DELETE /api/clients/:id` - Delete client (protected)

### Invoices
- `GET /api/invoices` - Get all invoices (protected)
- `GET /api/invoices/:id` - Get single invoice (protected)
- `POST /api/invoices` - Create invoice (protected)
- `PUT /api/invoices/:id` - Update invoice (protected)
- `DELETE /api/invoices/:id` - Delete invoice (protected)
- `GET /api/invoices/:id/pdf` - Download PDF (protected)
- `GET /api/invoices/stats` - Get statistics (protected)

### Payments
- `GET /api/payments/pricing` - Get pricing info (public)
- `POST /api/payments/checkout` - Create checkout session (protected)
- `POST /api/payments/verify` - Verify payment (protected)
- `GET /api/payments/history` - Payment history (protected)

### Templates
- `GET /api/templates` - Get available templates (protected)

## 💾 Database Schema

### Users
- id, name, email, password_hash, plan_type, invoice_count
- company_name, phone, address, logo_url
- is_active, created_at, updated_at

### Clients
- id, user_id, name, email, company, phone
- address, city, state, zip_code, country
- notes, is_active, created_at, updated_at

### Invoices
- id, user_id, client_id, invoice_number
- date, due_date, subtotal, tax_rate, tax_amount
- discount, total_amount, status, currency
- notes, terms, pdf_url, template_id
- payment_completed, created_at, updated_at

### Invoice Items
- id, invoice_id, description, quantity
- rate, line_total, unit, created_at, updated_at

### Payments
- id, user_id, invoice_id, amount, currency
- payment_method, payment_type, transaction_id
- status, payment_date, metadata, created_at, updated_at

## 🎨 Frontend Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Client-side routing
- **Redux Toolkit** - State management
- **Axios** - HTTP client
- **Tailwind CSS** - Styling framework
- **Lucide React** - Icon library
- **React Hot Toast** - Notifications
- **Stripe.js** - Payment integration

## 🛠️ Backend Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Sequelize** - ORM
- **MySQL2** - Database driver
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Joi** - Validation
- **PDFKit** - PDF generation
- **Stripe** - Payment processing
- **Helmet** - Security headers
- **CORS** - Cross-origin requests
- **Morgan** - HTTP logging

## 📝 Development Scripts

### Backend
```bash
npm run dev        # Start development server with nodemon
npm start          # Start production server
npm run migrate    # Run database migrations
```

### Frontend
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
```

## 🚢 Deployment

### Backend Deployment (Heroku)
1. Create Heroku app
2. Add MySQL addon (ClearDB or JawsDB)
3. Set environment variables
4. Deploy:
```bash
git push heroku main
```

### Frontend Deployment (Vercel)
1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically on push

### Database Migration
```bash
# On production
npm run migrate
```

## 🔒 Security Best Practices

- JWT tokens expire after 7 days
- Passwords hashed with bcrypt (10 rounds)
- Rate limiting on API endpoints
- CORS configuration
- Helmet security headers
- Input validation with Joi
- SQL injection protection (Sequelize)
- XSS protection

## 📊 Pricing Strategy

| Plan | Price | Features |
|------|-------|----------|
| Free | $0 | 1 free invoice |
| Pay-per-Invoice | $2/invoice | Classic template, PDF export |
| Premium | $5 one-time | Unlimited invoices, 5 templates, priority support |

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
- Open a GitHub issue
- Email: support@invoicegenerator.com

## 🎯 Roadmap

- [ ] PayPal payment integration
- [ ] Email invoice sending
- [ ] Recurring invoices
- [ ] Multi-currency support
- [ ] Invoice reminders
- [ ] Client portal
- [ ] Mobile app (React Native)
- [ ] API webhooks
- [ ] Advanced analytics
- [ ] Custom branding

## 👏 Acknowledgments

- PDFKit for PDF generation
- Stripe for payment processing
- Tailwind CSS for styling
- Lucide for icons

---

**Built with ❤️ for freelancers worldwide**
