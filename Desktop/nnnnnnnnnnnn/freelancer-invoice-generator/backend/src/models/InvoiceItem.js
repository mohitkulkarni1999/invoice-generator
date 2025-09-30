const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const InvoiceItem = sequelize.define('InvoiceItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  invoice_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'invoices',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  description: {
    type: DataTypes.STRING(500),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Description is required' }
    }
  },
  quantity: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 1.00,
    validate: {
      min: { args: [0.01], msg: 'Quantity must be at least 0.01' }
    }
  },
  rate: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: { args: [0], msg: 'Rate must be non-negative' }
    }
  },
  line_total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  unit: {
    type: DataTypes.STRING(50),
    defaultValue: 'hours',
    comment: 'hours, days, items, etc.'
  }
}, {
  tableName: 'invoice_items',
  timestamps: true,
  indexes: [
    { fields: ['invoice_id'] }
  ],
  hooks: {
    beforeSave: (item) => {
      item.line_total = (parseFloat(item.quantity) * parseFloat(item.rate)).toFixed(2);
    }
  }
});

module.exports = InvoiceItem;
