require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');

const { testConnection } = require('./config/database');
const { syncDatabase } = require('./models');
const routes = require('./routes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Static files (for serving PDFs)
app.use('/invoices', express.static(path.join(__dirname, '../invoices')));

// API routes
app.use(process.env.API_PREFIX || '/api', routes);

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Freelancer Invoice Generator API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      clients: '/api/clients',
      invoices: '/api/invoices',
      payments: '/api/payments',
      templates: '/api/templates',
      health: '/api/health'
    }
  });
});

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    console.log('🚀 Starting Freelancer Invoice Generator API...\n');

    // Test database connection
    console.log('📊 Testing database connection...');
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.error('❌ Failed to connect to database. Exiting...');
      process.exit(1);
    }

    // Sync database models
    console.log('🔄 Syncing database models...');
    const dbSynced = await syncDatabase(false);
    
    if (!dbSynced) {
      console.error('❌ Failed to sync database. Exiting...');
      process.exit(1);
    }

    // Start listening
    app.listen(PORT, () => {
      console.log('\n✅ Server started successfully!');
      console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🚪 Server running on port ${PORT}`);
      console.log(`📡 API endpoint: http://localhost:${PORT}${process.env.API_PREFIX || '/api'}`);
      console.log(`💳 Stripe: ${process.env.STRIPE_SECRET_KEY ? 'Configured' : 'Not configured'}`);
      console.log('\n📝 Available endpoints:');
      console.log('   - POST /api/auth/signup');
      console.log('   - POST /api/auth/login');
      console.log('   - GET  /api/auth/me');
      console.log('   - GET  /api/clients');
      console.log('   - POST /api/clients');
      console.log('   - GET  /api/invoices');
      console.log('   - POST /api/invoices');
      console.log('   - GET  /api/invoices/:id/pdf');
      console.log('   - POST /api/payments/checkout');
      console.log('   - GET  /api/payments/pricing');
      console.log('   - GET  /api/templates');
      console.log('\n🎉 Ready to accept requests!\n');
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;
