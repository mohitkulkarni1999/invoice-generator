const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Verify JWT token
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password_hash'] }
      });

      if (!user || !user.is_active) {
        return res.status(401).json({
          success: false,
          message: 'Invalid token or user inactive'
        });
      }

      req.user = user;
      req.userId = user.id;
      next();
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expired. Please login again.'
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during authentication'
    });
  }
};

// Check if user has premium plan
const requirePremium = (req, res, next) => {
  if (req.user.plan_type !== 'premium') {
    return res.status(403).json({
      success: false,
      message: 'This feature requires a premium plan'
    });
  }
  next();
};

// Check if user can generate invoice (payment check)
const checkInvoiceAccess = async (req, res, next) => {
  try {
    const user = req.user;

    // First invoice is free
    if (user.canGenerateFreeInvoice()) {
      req.freeInvoice = true;
      return next();
    }

    // Premium users have unlimited access
    if (user.plan_type === 'premium') {
      req.freeInvoice = false;
      return next();
    }

    // Free users need to pay per invoice
    req.freeInvoice = false;
    req.requiresPayment = true;
    next();
  } catch (error) {
    console.error('Invoice access check error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking invoice access'
    });
  }
};

module.exports = {
  authenticate,
  requirePremium,
  checkInvoiceAccess
};
