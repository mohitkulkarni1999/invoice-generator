const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { Payment, User, Invoice } = require('../models');
const { ApiError } = require('../middleware/errorHandler');
const { sequelize } = require('../config/database');

// @desc    Create Stripe checkout session
// @route   POST /api/payments/checkout
// @access  Private
const createCheckoutSession = async (req, res, next) => {
  try {
    const { payment_type, invoice_id } = req.body;

    if (!['per_invoice', 'premium_plan'].includes(payment_type)) {
      throw new ApiError(400, 'Invalid payment type');
    }

    let amount, description, metadata;

    if (payment_type === 'per_invoice') {
      // Per-invoice payment
      if (!invoice_id) {
        throw new ApiError(400, 'Invoice ID required for per-invoice payment');
      }

      const invoice = await Invoice.findOne({
        where: { id: invoice_id, user_id: req.userId }
      });

      if (!invoice) {
        throw new ApiError(404, 'Invoice not found');
      }

      if (invoice.payment_completed) {
        throw new ApiError(400, 'Payment already completed for this invoice');
      }

      amount = parseFloat(process.env.PRICE_PER_INVOICE) * 100; // Convert to cents
      description = `Invoice Generation - ${invoice.invoice_number}`;
      metadata = {
        payment_type: 'per_invoice',
        invoice_id: invoice_id,
        user_id: req.userId
      };
    } else {
      // Premium plan payment
      amount = parseFloat(process.env.PREMIUM_PLAN_PRICE) * 100; // Convert to cents
      description = 'Premium Plan - Unlimited Invoices';
      metadata = {
        payment_type: 'premium_plan',
        user_id: req.userId
      };
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: description
            },
            unit_amount: Math.round(amount)
          },
          quantity: 1
        }
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
      metadata
    });

    res.json({
      success: true,
      data: {
        sessionId: session.id,
        url: session.url
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify payment and update database
// @route   POST /api/payments/verify
// @access  Private
const verifyPayment = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const { session_id } = req.body;

    if (!session_id) {
      throw new ApiError(400, 'Session ID is required');
    }

    // Retrieve session from Stripe
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status !== 'paid') {
      throw new ApiError(400, 'Payment not completed');
    }

    const { payment_type, invoice_id, user_id } = session.metadata;

    // Verify user
    if (parseInt(user_id) !== req.userId) {
      throw new ApiError(403, 'Unauthorized payment verification');
    }

    // Check if payment already recorded
    const existingPayment = await Payment.findOne({
      where: { transaction_id: session.id }
    });

    if (existingPayment) {
      throw new ApiError(409, 'Payment already processed');
    }

    // Create payment record
    const payment = await Payment.create({
      user_id: req.userId,
      invoice_id: invoice_id || null,
      amount: session.amount_total / 100,
      currency: session.currency.toUpperCase(),
      payment_method: 'stripe',
      payment_type,
      transaction_id: session.id,
      status: 'completed',
      payment_date: new Date(),
      metadata: session.metadata
    }, { transaction: t });

    // Update based on payment type
    if (payment_type === 'per_invoice' && invoice_id) {
      // Mark invoice as payment completed
      await Invoice.update(
        { payment_completed: true },
        {
          where: { id: invoice_id },
          transaction: t
        }
      );
    } else if (payment_type === 'premium_plan') {
      // Upgrade user to premium
      await User.update(
        { plan_type: 'premium' },
        {
          where: { id: req.userId },
          transaction: t
        }
      );
    }

    await t.commit();

    // Fetch updated user
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ['password_hash'] }
    });

    res.json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        payment,
        user: {
          plan_type: user.plan_type,
          invoice_count: user.invoice_count
        }
      }
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private
const getPaymentHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Payment.findAndCountAll({
      where: { user_id: req.userId },
      include: [
        {
          model: Invoice,
          as: 'invoice',
          attributes: ['id', 'invoice_number', 'total_amount']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        payments: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment pricing info
// @route   GET /api/payments/pricing
// @access  Public
const getPricing = async (req, res) => {
  res.json({
    success: true,
    data: {
      per_invoice: {
        price: parseFloat(process.env.PRICE_PER_INVOICE),
        currency: 'USD',
        description: 'Pay per invoice generated'
      },
      premium_plan: {
        price: parseFloat(process.env.PREMIUM_PLAN_PRICE),
        currency: 'USD',
        description: 'Unlimited invoices + premium templates',
        features: [
          'Unlimited invoice generation',
          '5 premium templates',
          'Priority support',
          'Custom branding'
        ]
      },
      free_tier: {
        description: 'First invoice is completely free'
      }
    }
  });
};

module.exports = {
  createCheckoutSession,
  verifyPayment,
  getPaymentHistory,
  getPricing
};
