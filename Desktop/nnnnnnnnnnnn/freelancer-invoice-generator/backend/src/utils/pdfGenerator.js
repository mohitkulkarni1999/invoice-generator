const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Ensure invoices directory exists
const invoicesDir = path.join(__dirname, '../../invoices');
if (!fs.existsSync(invoicesDir)) {
  fs.mkdirSync(invoicesDir, { recursive: true });
}

// Template configurations with enhanced designs
const templates = {
  1: {
    name: 'Classic Blue',
    primaryColor: '#2563eb',
    secondaryColor: '#1e40af',
    headerBg: '#dbeafe',
    accentColor: '#3b82f6',
    lightBg: '#eff6ff'
  },
  2: {
    name: 'Modern Green',
    primaryColor: '#059669',
    secondaryColor: '#047857',
    headerBg: '#d1fae5',
    accentColor: '#10b981',
    lightBg: '#ecfdf5'
  },
  3: {
    name: 'Professional Gray',
    primaryColor: '#475569',
    secondaryColor: '#1e293b',
    headerBg: '#e2e8f0',
    accentColor: '#64748b',
    lightBg: '#f8fafc'
  },
  4: {
    name: 'Elegant Purple',
    primaryColor: '#7c3aed',
    secondaryColor: '#6d28d9',
    headerBg: '#e9d5ff',
    accentColor: '#a855f7',
    lightBg: '#faf5ff'
  },
  5: {
    name: 'Bold Red',
    primaryColor: '#dc2626',
    secondaryColor: '#b91c1c',
    headerBg: '#fecaca',
    accentColor: '#ef4444',
    lightBg: '#fef2f2'
  },
  6: {
    name: 'Ocean Teal',
    primaryColor: '#0891b2',
    secondaryColor: '#0e7490',
    headerBg: '#cffafe',
    accentColor: '#06b6d4',
    lightBg: '#ecfeff'
  },
  7: {
    name: 'Sunset Orange',
    primaryColor: '#ea580c',
    secondaryColor: '#c2410c',
    headerBg: '#fed7aa',
    accentColor: '#f97316',
    lightBg: '#fff7ed'
  },
  8: {
    name: 'Royal Indigo',
    primaryColor: '#4f46e5',
    secondaryColor: '#4338ca',
    headerBg: '#e0e7ff',
    accentColor: '#6366f1',
    lightBg: '#eef2ff'
  },
  9: {
    name: 'Forest Green',
    primaryColor: '#16a34a',
    secondaryColor: '#15803d',
    headerBg: '#bbf7d0',
    accentColor: '#22c55e',
    lightBg: '#f0fdf4'
  },
  10: {
    name: 'Midnight Black',
    primaryColor: '#171717',
    secondaryColor: '#0a0a0a',
    headerBg: '#d4d4d4',
    accentColor: '#525252',
    lightBg: '#fafafa'
  }
};

/**
 * Generate PDF invoice
 * @param {Object} invoice - Invoice data with items and client
 * @param {Object} user - User/freelancer data
 * @param {Number} templateId - Template ID (1-5)
 * @returns {Promise<String>} - Path to generated PDF
 */
const generateInvoicePDF = async (invoice, user, templateId = 1) => {
  // Currency configuration - using INR
  const currencySymbol = '₹';
  const currencyCode = 'INR';
  return new Promise((resolve, reject) => {
    try {
      const template = templates[templateId] || templates[1];
      const fileName = `invoice_${invoice.invoice_number.replace(/\//g, '_')}_${Date.now()}.pdf`;
      const filePath = path.join(invoicesDir, fileName);

      // Create PDF document
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50
      });

      // Pipe to file
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Helper function to draw colored rectangle
      const drawRect = (x, y, width, height, color) => {
        doc.rect(x, y, width, height).fill(color);
      };

      // Header background with gradient effect (simulated with rectangles)
      drawRect(0, 0, 612, 160, template.headerBg);
      drawRect(0, 0, 612, 3, template.primaryColor); // Top accent line
      
      // Decorative side accent
      drawRect(0, 0, 5, 842, template.accentColor);

      // Company/Freelancer Info (Left side) - Enhanced
      doc.fillColor(template.primaryColor)
         .fontSize(28)
         .font('Helvetica-Bold')
         .text(user.name || 'Freelancer', 60, 45);

      doc.fillColor('#1f2937')
         .fontSize(10)
         .font('Helvetica');

      let yPos = 80;
      if (user.company_name) {
        doc.fillColor(template.secondaryColor)
           .fontSize(11)
           .font('Helvetica-Bold')
           .text(user.company_name, 60, yPos);
        yPos += 18;
      }
      if (user.email) {
        doc.fillColor('#4b5563')
           .fontSize(9)
           .font('Helvetica')
           .text('✉ ' + user.email, 60, yPos);
        yPos += 14;
      }
      if (user.phone) {
        doc.fillColor('#4b5563')
           .fontSize(9)
           .text('☎ ' + user.phone, 60, yPos);
        yPos += 14;
      }
      if (user.address) {
        doc.fillColor('#6b7280')
           .fontSize(8)
           .text('⌂ ' + user.address, 60, yPos, { width: 250 });
      }

      // Invoice Title & Number (Right side) - Enhanced with box
      const rightBoxX = 380;
      const rightBoxY = 40;
      const rightBoxWidth = 182;
      const rightBoxHeight = 105;
      
      // Invoice title box with border
      doc.rect(rightBoxX, rightBoxY, rightBoxWidth, rightBoxHeight)
         .lineWidth(2)
         .strokeColor(template.primaryColor)
         .fillAndStroke(template.lightBg, template.primaryColor);

      doc.fillColor(template.primaryColor)
         .fontSize(32)
         .font('Helvetica-Bold')
         .text('INVOICE', rightBoxX, rightBoxY + 15, { width: rightBoxWidth, align: 'center' });

      // Invoice details in box
      doc.fillColor('#1f2937')
         .fontSize(9)
         .font('Helvetica-Bold')
         .text('Invoice Number', rightBoxX + 10, rightBoxY + 55)
         .fillColor('#4b5563')
         .font('Helvetica')
         .text(invoice.invoice_number, rightBoxX + 10, rightBoxY + 68);

      doc.fillColor('#1f2937')
         .font('Helvetica-Bold')
         .text('Issue Date', rightBoxX + 10, rightBoxY + 85)
         .fillColor('#4b5563')
         .font('Helvetica')
         .text(new Date(invoice.date).toLocaleDateString(), rightBoxX + 10, rightBoxY + 98);

      // Status badge with better styling
      const statusColors = {
        draft: { bg: '#f3f4f6', text: '#6b7280' },
        sent: { bg: '#dbeafe', text: '#1e40af' },
        paid: { bg: '#d1fae5', text: '#065f46' },
        overdue: { bg: '#fee2e2', text: '#991b1b' },
        cancelled: { bg: '#e5e7eb', text: '#374151' }
      };
      const statusStyle = statusColors[invoice.status] || statusColors.draft;
      
      doc.rect(rightBoxX + 95, rightBoxY + 55, 77, 48)
         .fillAndStroke(statusStyle.bg, template.accentColor);
      
      doc.fillColor(statusStyle.text)
         .fontSize(8)
         .font('Helvetica-Bold')
         .text('STATUS', rightBoxX + 95, rightBoxY + 62, { width: 77, align: 'center' })
         .fontSize(10)
         .text(invoice.status.toUpperCase(), rightBoxX + 95, rightBoxY + 78, { width: 77, align: 'center' });

      // Bill To section with enhanced styling
      yPos = 185;
      
      // Two-column layout for Bill To and Due Date
      const billToX = 60;
      const dueDateX = 350;
      
      // Bill To box
      doc.rect(billToX - 5, yPos - 5, 250, 100)
         .lineWidth(1)
         .strokeColor(template.accentColor)
         .stroke();
      
      doc.fillColor(template.primaryColor)
         .fontSize(11)
         .font('Helvetica-Bold')
         .text('BILL TO', billToX, yPos);

      yPos += 18;
      doc.fillColor('#111827')
         .fontSize(12)
         .font('Helvetica-Bold')
         .text(invoice.client.name, billToX, yPos);

      yPos += 16;
      doc.fillColor('#4b5563')
         .fontSize(9)
         .font('Helvetica');

      if (invoice.client.company) {
        doc.text(invoice.client.company, billToX, yPos);
        yPos += 12;
      }
      if (invoice.client.email) {
        doc.text('✉ ' + invoice.client.email, billToX, yPos);
        yPos += 12;
      }
      if (invoice.client.phone) {
        doc.text('☎ ' + invoice.client.phone, billToX, yPos);
        yPos += 12;
      }
      if (invoice.client.address) {
        const addressParts = [];
        if (invoice.client.address) addressParts.push(invoice.client.address);
        
        // Combine city, state, zip on one line
        const locationParts = [];
        if (invoice.client.city) locationParts.push(invoice.client.city);
        if (invoice.client.state) locationParts.push(invoice.client.state);
        if (invoice.client.zip_code) locationParts.push(invoice.client.zip_code);
        
        if (locationParts.length > 0) {
          addressParts.push(locationParts.join(', '));
        }
        
        doc.fontSize(8)
           .text('⌂ ' + addressParts.join('\n   '), billToX, yPos, { width: 240 });
      }
      
      // Due Date box
      const dueDateY = 185;
      doc.rect(dueDateX, dueDateY - 5, 207, 48)
         .fillAndStroke(template.lightBg, template.accentColor);
      
      doc.fillColor(template.secondaryColor)
         .fontSize(10)
         .font('Helvetica-Bold')
         .text('PAYMENT DUE', dueDateX + 10, dueDateY + 5);
      
      doc.fillColor(template.primaryColor)
         .fontSize(16)
         .text(new Date(invoice.due_date).toLocaleDateString('en-US', { 
           month: 'short', 
           day: 'numeric', 
           year: 'numeric' 
         }), dueDateX + 10, dueDateY + 22);
      
      yPos = Math.max(yPos, dueDateY + 60);

      // Items table with enhanced design
      yPos = Math.max(yPos, 310);
      
      // Table header with gradient effect
      drawRect(55, yPos, 502, 35, template.primaryColor);
      drawRect(55, yPos, 502, 3, template.secondaryColor); // Top accent
      
      doc.fillColor('#ffffff')
         .fontSize(10)
         .font('Helvetica-Bold')
         .text('DESCRIPTION', 65, yPos + 12, { width: 240 })
         .text('QTY', 315, yPos + 12, { width: 55, align: 'right' })
         .text('RATE', 380, yPos + 12, { width: 70, align: 'right' })
         .text('AMOUNT', 460, yPos + 12, { width: 87, align: 'right' });

      yPos += 35;

      // Table items with enhanced styling
      doc.fillColor('#1f2937').fontSize(9).font('Helvetica');

      invoice.items.forEach((item, index) => {
        // Check if we need a new page
        if (yPos > 700) {
          doc.addPage();
          // Redraw header on new page
          drawRect(0, 0, 5, 842, template.accentColor);
          yPos = 50;
        }

        // Alternate row background with border
        const rowBg = index % 2 === 0 ? template.lightBg : '#ffffff';
        drawRect(55, yPos - 6, 502, 28, rowBg);
        
        // Row border
        doc.moveTo(55, yPos + 22).lineTo(557, yPos + 22).strokeColor('#e5e7eb').lineWidth(0.5).stroke();

        doc.fillColor('#374151')
           .fontSize(9)
           .font('Helvetica')
           .text(item.description, 65, yPos, { width: 240 })
           .fillColor('#6b7280')
           .fontSize(8)
           .text(`${item.quantity} ${item.unit}`, 315, yPos, { width: 55, align: 'right' })
           .text(`${currencySymbol}${parseFloat(item.rate).toFixed(2)}`, 380, yPos, { width: 70, align: 'right' })
           .fillColor('#111827')
           .fontSize(9)
           .font('Helvetica-Bold')
           .text(`${currencySymbol}${parseFloat(item.line_total).toFixed(2)}`, 460, yPos, { width: 87, align: 'right' });

        yPos += 28;
      });

      // Totals section with enhanced design
      yPos += 10;
      doc.moveTo(55, yPos).lineTo(557, yPos).strokeColor(template.accentColor).lineWidth(2).stroke();
      yPos += 20;

      const totalsX = 385;
      const totalsWidth = 172;
      
      // Totals box background
      const totalsBoxY = yPos - 10;
      const totalsBoxHeight = invoice.tax_rate > 0 || invoice.discount > 0 ? 120 : 80;
      doc.rect(totalsX - 10, totalsBoxY, totalsWidth, totalsBoxHeight)
         .fillAndStroke(template.lightBg, template.accentColor);

      doc.fontSize(10).font('Helvetica');

      // Subtotal
      doc.fillColor('#4b5563')
         .text('Subtotal:', totalsX, yPos)
         .fillColor('#111827')
         .font('Helvetica-Bold')
         .text(`${currencySymbol}${parseFloat(invoice.subtotal).toFixed(2)}`, totalsX + 85, yPos, { width: 67, align: 'right' })
         .font('Helvetica');
      yPos += 22;

      // Tax
      if (invoice.tax_rate > 0) {
        doc.fillColor('#4b5563')
           .text(`Tax (${invoice.tax_rate}%):`, totalsX, yPos)
           .fillColor('#111827')
           .font('Helvetica-Bold')
           .text(`${currencySymbol}${parseFloat(invoice.tax_amount).toFixed(2)}`, totalsX + 85, yPos, { width: 67, align: 'right' })
           .font('Helvetica');
        yPos += 22;
      }

      // Discount
      if (invoice.discount > 0) {
        doc.fillColor('#4b5563')
           .text('Discount:', totalsX, yPos)
           .fillColor('#dc2626')
           .font('Helvetica-Bold')
           .text(`-${currencySymbol}${parseFloat(invoice.discount).toFixed(2)}`, totalsX + 85, yPos, { width: 67, align: 'right' })
           .font('Helvetica');
        yPos += 22;
      }

      // Total with prominent styling
      yPos += 8;
      drawRect(totalsX - 10, yPos - 6, totalsWidth, 38, template.primaryColor);
      doc.fillColor('#ffffff')
         .fontSize(13)
         .font('Helvetica-Bold')
         .text('AMOUNT DUE:', totalsX, yPos + 8)
         .fontSize(16)
         .text(`${currencySymbol}${parseFloat(invoice.total_amount).toFixed(2)}`, totalsX + 85, yPos + 8, { width: 67, align: 'right' });

      // Notes section
      if (invoice.notes) {
        yPos += 60;
        doc.fillColor(template.primaryColor)
           .fontSize(11)
           .font('Helvetica-Bold')
           .text('NOTES:', 50, yPos);
        
        yPos += 20;
        doc.fillColor('#374151')
           .fontSize(9)
           .font('Helvetica')
           .text(invoice.notes, 50, yPos, { width: 500 });
      }

      // Terms section
      if (invoice.terms) {
        yPos += invoice.notes ? 40 : 60;
        doc.fillColor(template.primaryColor)
           .fontSize(11)
           .font('Helvetica-Bold')
           .text('TERMS & CONDITIONS:', 50, yPos);
        
        yPos += 20;
        doc.fillColor('#374151')
           .fontSize(9)
           .font('Helvetica')
           .text(invoice.terms, 50, yPos, { width: 500 });
      }

      // Footer
      const footerY = 750;
      doc.fontSize(8)
         .fillColor('#9ca3af')
         .text(
           'Thank you for your business!',
           50,
           footerY,
           { align: 'center', width: 512 }
         );

      // Finalize PDF
      doc.end();

      stream.on('finish', () => {
        resolve(`/invoices/${fileName}`);
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Get template list
 */
const getTemplates = () => {
  return Object.entries(templates).map(([id, template]) => ({
    id: parseInt(id),
    name: template.name,
    isPremium: parseInt(id) > 1
  }));
};

module.exports = {
  generateInvoicePDF,
  getTemplates
};
