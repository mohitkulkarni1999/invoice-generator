const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const pdfController = require('../controllers/pdfController');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

// All routes require authentication
router.use(authenticate);

// Stats route must come before :id routes
router.get('/stats', invoiceController.getInvoiceStats);

// Invoice CRUD
router.get('/', invoiceController.getInvoices);
router.get('/:id', invoiceController.getInvoice);
router.post('/', validate(schemas.invoice), invoiceController.createInvoice);
router.put('/:id', validate(schemas.invoice), invoiceController.updateInvoice);
router.patch('/:id/status', validate(schemas.updateInvoiceStatus), invoiceController.updateInvoiceStatus);
router.delete('/:id', invoiceController.deleteInvoice);

// PDF generation
router.get('/:id/pdf', pdfController.downloadInvoicePDF);
router.get('/:id/preview', pdfController.previewInvoicePDF);

module.exports = router;
