const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  invoice_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'invoices',
      key: 'id'
    },
    onDelete: 'SET NULL',
    comment: 'NULL for premium plan purchases'
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: { args: [0], msg: 'Amount must be non-negative' }
    }
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'INR'
  },
  payment_method: {
    type: DataTypes.ENUM('stripe', 'paypal'),
    allowNull: false
  },
  payment_type: {
    type: DataTypes.ENUM('per_invoice', 'premium_plan'),
    allowNull: false
  },
  transaction_id: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    comment: 'Stripe/PayPal transaction ID'
  },
  status: {
    type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
    defaultValue: 'pending',
    allowNull: false
  },
  payment_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Additional payment metadata'
  }
}, {
  tableName: 'payments',
  timestamps: true,
  indexes: [
    { fields: ['user_id'] },
    { fields: ['invoice_id'] },
    { fields: ['transaction_id'] },
    { fields: ['status'] }
  ]
});

module.exports = Payment;
