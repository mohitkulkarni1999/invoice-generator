const { Invoice, InvoiceItem, Client, User } = require('../models');
const { ApiError } = require('../middleware/errorHandler');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

// @desc    Get all invoices for logged-in user
// @route   GET /api/invoices
// @access  Private
const getInvoices = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { user_id: req.userId };

    if (status) {
      whereClause.status = status;
    }

    // Search by invoice number or client name
    if (search) {
      whereClause[Op.or] = [
        { invoice_number: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Invoice.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Client,
          as: 'client',
          attributes: ['id', 'name', 'email', 'company']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        invoices: rows,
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

// @desc    Get single invoice with items
// @route   GET /api/invoices/:id
// @access  Private
const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({
      where: {
        id: req.params.id,
        user_id: req.userId
      },
      include: [
        {
          model: Client,
          as: 'client'
        },
        {
          model: InvoiceItem,
          as: 'items'
        }
      ]
    });

    if (!invoice) {
      throw new ApiError(404, 'Invoice not found');
    }

    res.json({
      success: true,
      data: { invoice }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new invoice
// @route   POST /api/invoices
// @access  Private
const createInvoice = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const { client_id, date, due_date, items, tax_rate, discount, notes, terms, template_id, currency } = req.body;

    // Verify client belongs to user
    const client = await Client.findOne({
      where: { id: client_id, user_id: req.userId }
    });

    if (!client) {
      throw new ApiError(404, 'Client not found');
    }

    // Calculate totals
    let subtotal = 0;
    items.forEach(item => {
      const lineTotal = parseFloat(item.quantity) * parseFloat(item.rate);
      subtotal += lineTotal;
    });

    const taxAmount = (subtotal * (tax_rate || 0)) / 100;
    const totalAmount = subtotal + taxAmount - (discount || 0);

    // Generate invoice number
    const invoiceNumber = await Invoice.generateInvoiceNumber(req.userId);

    // Create invoice
    const invoice = await Invoice.create({
      user_id: req.userId,
      client_id,
      invoice_number: invoiceNumber,
      date,
      due_date,
      subtotal: subtotal.toFixed(2),
      tax_rate: tax_rate || 0,
      tax_amount: taxAmount.toFixed(2),
      discount: discount || 0,
      total_amount: totalAmount.toFixed(2),
      notes,
      terms,
      template_id: template_id || 1,
      currency: currency || 'USD',
      status: 'draft'
    }, { transaction: t });

    // Create invoice items
    const invoiceItems = items.map(item => ({
      invoice_id: invoice.id,
      description: item.description,
      quantity: item.quantity,
      rate: item.rate,
      unit: item.unit || 'hours'
    }));

    await InvoiceItem.bulkCreate(invoiceItems, { transaction: t });

    // Update user invoice count
    await User.increment('invoice_count', {
      where: { id: req.userId },
      transaction: t
    });

    await t.commit();

    // Fetch complete invoice with relations
    const completeInvoice = await Invoice.findByPk(invoice.id, {
      include: [
        { model: Client, as: 'client' },
        { model: InvoiceItem, as: 'items' }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: { invoice: completeInvoice }
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// @desc    Update invoice
// @route   PUT /api/invoices/:id
// @access  Private
const updateInvoice = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const invoice = await Invoice.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!invoice) {
      throw new ApiError(404, 'Invoice not found');
    }

    // Can only update draft invoices
    if (invoice.status !== 'draft') {
      throw new ApiError(400, 'Only draft invoices can be updated');
    }

    const { date, due_date, items, tax_rate, discount, notes, terms } = req.body;

    // Recalculate totals if items provided
    if (items) {
      let subtotal = 0;
      items.forEach(item => {
        const lineTotal = parseFloat(item.quantity) * parseFloat(item.rate);
        subtotal += lineTotal;
      });

      const taxAmount = (subtotal * (tax_rate || invoice.tax_rate)) / 100;
      const totalAmount = subtotal + taxAmount - (discount !== undefined ? discount : invoice.discount);

      invoice.subtotal = subtotal.toFixed(2);
      invoice.tax_amount = taxAmount.toFixed(2);
      invoice.total_amount = totalAmount.toFixed(2);

      // Delete old items and create new ones
      await InvoiceItem.destroy({
        where: { invoice_id: invoice.id },
        transaction: t
      });

      const invoiceItems = items.map(item => ({
        invoice_id: invoice.id,
        description: item.description,
        quantity: item.quantity,
        rate: item.rate,
        unit: item.unit || 'hours'
      }));

      await InvoiceItem.bulkCreate(invoiceItems, { transaction: t });
    }

    // Update other fields
    if (date) invoice.date = date;
    if (due_date) invoice.due_date = due_date;
    if (tax_rate !== undefined) invoice.tax_rate = tax_rate;
    if (discount !== undefined) invoice.discount = discount;
    if (notes !== undefined) invoice.notes = notes;
    if (terms !== undefined) invoice.terms = terms;

    await invoice.save({ transaction: t });
    await t.commit();

    // Fetch updated invoice
    const updatedInvoice = await Invoice.findByPk(invoice.id, {
      include: [
        { model: Client, as: 'client' },
        { model: InvoiceItem, as: 'items' }
      ]
    });

    res.json({
      success: true,
      message: 'Invoice updated successfully',
      data: { invoice: updatedInvoice }
    });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

// @desc    Update invoice status
// @route   PATCH /api/invoices/:id/status
// @access  Private
const updateInvoiceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const invoice = await Invoice.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!invoice) {
      throw new ApiError(404, 'Invoice not found');
    }

    invoice.status = status;
    await invoice.save();

    res.json({
      success: true,
      message: 'Invoice status updated successfully',
      data: { invoice }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
// @access  Private
const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!invoice) {
      throw new ApiError(404, 'Invoice not found');
    }

    // Can only delete draft invoices
    if (invoice.status !== 'draft') {
      throw new ApiError(400, 'Only draft invoices can be deleted');
    }

    await invoice.destroy();

    res.json({
      success: true,
      message: 'Invoice deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get invoice statistics
// @route   GET /api/invoices/stats
// @access  Private
const getInvoiceStats = async (req, res, next) => {
  try {
    const stats = await Invoice.findAll({
      where: { user_id: req.userId },
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('total_amount')), 'total']
      ],
      group: ['status'],
      raw: true
    });

    const totalInvoices = await Invoice.count({
      where: { user_id: req.userId }
    });

    const totalEarnings = await Invoice.sum('total_amount', {
      where: {
        user_id: req.userId,
        status: 'paid'
      }
    }) || 0;

    const pendingAmount = await Invoice.sum('total_amount', {
      where: {
        user_id: req.userId,
        status: 'sent'
      }
    }) || 0;

    res.json({
      success: true,
      data: {
        total_invoices: totalInvoices,
        total_earnings: parseFloat(totalEarnings).toFixed(2),
        pending_amount: parseFloat(pendingAmount).toFixed(2),
        by_status: stats
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  updateInvoiceStatus,
  deleteInvoice,
  getInvoiceStats
};
