const { Invoice, InvoiceItem, Client, User } = require('../models');
const { ApiError } = require('../middleware/errorHandler');
const { generateInvoicePDF, getTemplates } = require('../utils/pdfGenerator');

// @desc    Generate and download invoice PDF
// @route   GET /api/invoices/:id/pdf
// @access  Private
const downloadInvoicePDF = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { template = 1 } = req.query;

    // Fetch invoice with all relations
    const invoice = await Invoice.findOne({
      where: { id, user_id: req.userId },
      include: [
        { model: Client, as: 'client' },
        { model: InvoiceItem, as: 'items' }
      ]
    });

    if (!invoice) {
      throw new ApiError(404, 'Invoice not found');
    }

    // Get user data
    const user = await User.findByPk(req.userId, {
      attributes: ['name', 'email', 'phone', 'company_name', 'address', 'plan_type']
    });

    // Check if user can download PDF
    const isFirstInvoice = user.invoice_count === 1;
    const isPremiumUser = user.plan_type === 'premium';
    const hasPayment = invoice.payment_completed;
    const isDevelopment = process.env.NODE_ENV === 'development';

    // Skip payment check in development mode
    if (!isDevelopment && !isFirstInvoice && !isPremiumUser && !hasPayment) {
      return res.status(403).json({
        success: false,
        message: 'Payment required to download invoice',
        requiresPayment: true,
        invoiceId: invoice.id
      });
    }

    // Check template access (premium templates require premium plan)
    const templateId = parseInt(template);
    if (templateId > 1 && user.plan_type !== 'premium') {
      throw new ApiError(403, 'Premium templates require a premium plan');
    }

    // Generate PDF
    const pdfPath = await generateInvoicePDF(invoice, user, templateId);

    // Update invoice with PDF URL
    invoice.pdf_url = pdfPath;
    await invoice.save();

    // Send PDF file
    const fullPath = require('path').join(__dirname, '../..', pdfPath);
    res.download(fullPath, `invoice_${invoice.invoice_number}.pdf`, (err) => {
      if (err) {
        console.error('PDF download error:', err);
        next(new ApiError(500, 'Error downloading PDF'));
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Preview invoice PDF (without downloading)
// @route   GET /api/invoices/:id/preview
// @access  Private
const previewInvoicePDF = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { template = 1 } = req.query;

    const invoice = await Invoice.findOne({
      where: { id, user_id: req.userId },
      include: [
        { model: Client, as: 'client' },
        { model: InvoiceItem, as: 'items' }
      ]
    });

    if (!invoice) {
      throw new ApiError(404, 'Invoice not found');
    }

    const user = await User.findByPk(req.userId, {
      attributes: ['name', 'email', 'phone', 'company_name', 'address', 'plan_type']
    });

    // Template access check
    const templateId = parseInt(template);
    if (templateId > 1 && user.plan_type !== 'premium') {
      throw new ApiError(403, 'Premium templates require a premium plan');
    }

    const pdfPath = await generateInvoicePDF(invoice, user, templateId);
    const fullPath = require('path').join(__dirname, '../..', pdfPath);

    res.contentType('application/pdf');
    res.sendFile(fullPath);
  } catch (error) {
    next(error);
  }
};

// @desc    Get available templates
// @route   GET /api/templates
// @access  Private
const getAvailableTemplates = async (req, res, next) => {
  try {
    const templates = getTemplates();
    const user = await User.findByPk(req.userId);

    res.json({
      success: true,
      data: {
        templates,
        userPlan: user.plan_type,
        accessibleTemplates: user.plan_type === 'premium' 
          ? templates.map(t => t.id)
          : [1]
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  downloadInvoicePDF,
  previewInvoicePDF,
  getAvailableTemplates
};
