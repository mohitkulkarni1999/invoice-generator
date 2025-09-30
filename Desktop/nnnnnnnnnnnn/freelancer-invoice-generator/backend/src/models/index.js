const { sequelize } = require('../config/database');
const User = require('./User');
const Client = require('./Client');
const Invoice = require('./Invoice');
const InvoiceItem = require('./InvoiceItem');
const Payment = require('./Payment');

// Define associations
User.hasMany(Client, { foreignKey: 'user_id', as: 'clients', onDelete: 'CASCADE' });
Client.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Invoice, { foreignKey: 'user_id', as: 'invoices', onDelete: 'CASCADE' });
Invoice.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Client.hasMany(Invoice, { foreignKey: 'client_id', as: 'invoices', onDelete: 'RESTRICT' });
Invoice.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });

Invoice.hasMany(InvoiceItem, { foreignKey: 'invoice_id', as: 'items', onDelete: 'CASCADE' });
InvoiceItem.belongsTo(Invoice, { foreignKey: 'invoice_id', as: 'invoice' });

User.hasMany(Payment, { foreignKey: 'user_id', as: 'payments', onDelete: 'CASCADE' });
Payment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Invoice.hasMany(Payment, { foreignKey: 'invoice_id', as: 'payments', onDelete: 'SET NULL' });
Payment.belongsTo(Invoice, { foreignKey: 'invoice_id', as: 'invoice' });

// Sync database
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force, alter: !force });
    console.log(`✅ Database ${force ? 'recreated' : 'synced'} successfully`);
    return true;
  } catch (error) {
    console.error('❌ Database sync error:', error.message);
    return false;
  }
};

module.exports = {
  sequelize,
  User,
  Client,
  Invoice,
  InvoiceItem,
  Payment,
  syncDatabase
};
