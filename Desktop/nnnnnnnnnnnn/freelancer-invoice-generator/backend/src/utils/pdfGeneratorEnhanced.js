const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Ensure invoices directory exists
const invoicesDir = path.join(__dirname, '../../invoices');
if (!fs.existsSync(invoicesDir)) {
  fs.mkdirSync(invoicesDir, { recursive: true });
}

// 10 Professional Template configurations
const templates = {
  1: { name: 'Classic Blue', primary: '#2563eb', secondary: '#1e40af', header: '#dbeafe', accent: '#3b82f6', light: '#eff6ff' },
  2: { name: 'Modern Green', primary: '#059669', secondary: '#047857', header: '#d1fae5', accent: '#10b981', light: '#ecfdf5' },
  3: { name: 'Professional Gray', primary: '#475569', secondary: '#1e293b', header: '#e2e8f0', accent: '#64748b', light: '#f8fafc' },
  4: { name: 'Elegant Purple', primary: '#7c3aed', secondary: '#6d28d9', header: '#e9d5ff', accent: '#a855f7', light: '#faf5ff' },
  5: { name: 'Bold Red', primary: '#dc2626', secondary: '#b91c1c', header: '#fecaca', accent: '#ef4444', light: '#fef2f2' },
  6: { name: 'Ocean Teal', primary: '#0891b2', secondary: '#0e7490', header: '#cffafe', accent: '#06b6d4', light: '#ecfeff' },
  7: { name: 'Sunset Orange', primary: '#ea580c', secondary: '#c2410c', header: '#fed7aa', accent: '#f97316', light: '#fff7ed' },
  8: { name: 'Royal Indigo', primary: '#4f46e5', secondary: '#4338ca', header: '#e0e7ff', accent: '#6366f1', light: '#eef2ff' },
  9: { name: 'Forest Green', primary: '#16a34a', secondary: '#15803d', header: '#bbf7d0', accent: '#22c55e', light: '#f0fdf4' },
  10: { name: 'Midnight Black', primary: '#171717', secondary: '#0a0a0a', header: '#d4d4d4', accent: '#525252', light: '#fafafa' }
};

const generateInvoicePDF = async (invoice, user, templateId = 1) => {
  return new Promise((resolve, reject) => {
    try {
      const template = templates[templateId] || templates[1];
      const fileName = `invoice_${invoice.invoice_number.replace(/\//g, '_')}_${Date.now()}.pdf`;
      const filePath = path.join(invoicesDir, fileName);
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      const drawRect = (x, y, w, h, color) => { doc.rect(x, y, w, h).fill(color); };
      
      // Enhanced Header
      drawRect(0, 0, 612, 160, template.header);
      drawRect(0, 0, 612, 3, template.primary);
      drawRect(0, 0, 5, 842, template.accent);

      doc.fillColor(template.primary).fontSize(28).font('Helvetica-Bold').text(user.name || 'Freelancer', 60, 45);
      let y = 80;
      if (user.company_name) { doc.fillColor(template.secondary).fontSize(11).text(user.company_name, 60, y); y += 18; }
      if (user.email) { doc.fillColor('#4b5563').fontSize(9).font('Helvetica').text('✉ ' + user.email, 60, y); y += 14; }
      if (user.phone) { doc.text('☎ ' + user.phone, 60, y); y += 14; }
      if (user.address) { doc.fillColor('#6b7280').fontSize(8).text('⌂ ' + user.address, 60, y, { width: 250 }); }

      // Invoice Box
      doc.rect(380, 40, 182, 105).lineWidth(2).strokeColor(template.primary).fillAndStroke(template.light, template.primary);
      doc.fillColor(template.primary).fontSize(32).font('Helvetica-Bold').text('INVOICE', 380, 55, { width: 182, align: 'center' });
      doc.fillColor('#1f2937').fontSize(9).font('Helvetica-Bold').text('Invoice Number', 390, 95).fillColor('#4b5563').font('Helvetica').text(invoice.invoice_number, 390, 108);
      doc.fillColor('#1f2937').font('Helvetica-Bold').text('Issue Date', 390, 125).fillColor('#4b5563').font('Helvetica').text(new Date(invoice.date).toLocaleDateString(), 390, 138);

      // Status Badge
      const statusStyles = {
        draft: { bg: '#f3f4f6', text: '#6b7280' }, sent: { bg: '#dbeafe', text: '#1e40af' },
        paid: { bg: '#d1fae5', text: '#065f46' }, overdue: { bg: '#fee2e2', text: '#991b1b' },
        cancelled: { bg: '#e5e7eb', text: '#374151' }
      };
      const status = statusStyles[invoice.status] || statusStyles.draft;
      doc.rect(475, 95, 77, 48).fillAndStroke(status.bg, template.accent);
      doc.fillColor(status.text).fontSize(8).font('Helvetica-Bold').text('STATUS', 475, 102, { width: 77, align: 'center' });
      doc.fontSize(10).text(invoice.status.toUpperCase(), 475, 118, { width: 77, align: 'center' });

      // Bill To
      y = 185;
      doc.rect(55, 180, 250, 100).lineWidth(1).strokeColor(template.accent).stroke();
      doc.fillColor(template.primary).fontSize(11).font('Helvetica-Bold').text('BILL TO', 60, y);
      y += 18; doc.fillColor('#111827').fontSize(12).text(invoice.client.name, 60, y);
      y += 16; doc.fillColor('#4b5563').fontSize(9).font('Helvetica');
      if (invoice.client.company) { doc.text(invoice.client.company, 60, y); y += 12; }
      if (invoice.client.email) { doc.text('✉ ' + invoice.client.email, 60, y); y += 12; }
      if (invoice.client.phone) { doc.text('☎ ' + invoice.client.phone, 60, y); y += 12; }

      // Due Date Box
      doc.rect(350, 180, 207, 48).fillAndStroke(template.light, template.accent);
      doc.fillColor(template.secondary).fontSize(10).font('Helvetica-Bold').text('PAYMENT DUE', 360, 185);
      doc.fillColor(template.primary).fontSize(16).text(new Date(invoice.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), 360, 207);

      // Table Header
      y = 310;
      drawRect(55, y, 502, 35, template.primary);
      drawRect(55, y, 502, 3, template.secondary);
      doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold');
      doc.text('DESCRIPTION', 65, y + 12, { width: 240 }).text('QTY', 315, y + 12, { width: 55, align: 'right' });
      doc.text('RATE', 380, y + 12, { width: 70, align: 'right' }).text('AMOUNT', 460, y + 12, { width: 87, align: 'right' });

      // Table Items
      y += 35;
      invoice.items.forEach((item, i) => {
        if (y > 700) { doc.addPage(); drawRect(0, 0, 5, 842, template.accent); y = 50; }
        const bg = i % 2 === 0 ? template.light : '#ffffff';
        drawRect(55, y - 6, 502, 28, bg);
        doc.moveTo(55, y + 22).lineTo(557, y + 22).strokeColor('#e5e7eb').lineWidth(0.5).stroke();
        doc.fillColor('#374151').fontSize(9).font('Helvetica').text(item.description, 65, y, { width: 240 });
        doc.fillColor('#6b7280').fontSize(8).text(`${item.quantity} ${item.unit}`, 315, y, { width: 55, align: 'right' });
        doc.text(`₹${parseFloat(item.rate).toFixed(2)}`, 380, y, { width: 70, align: 'right' });
        doc.fillColor('#111827').fontSize(9).font('Helvetica-Bold').text(`₹${parseFloat(item.line_total).toFixed(2)}`, 460, y, { width: 87, align: 'right' });
        y += 28;
      });

      // Totals
      y += 10; doc.moveTo(55, y).lineTo(557, y).strokeColor(template.accent).lineWidth(2).stroke(); y += 20;
      const tx = 385;
      doc.rect(tx - 10, y - 10, 172, (invoice.tax_rate > 0 || invoice.discount > 0 ? 120 : 80)).fillAndStroke(template.light, template.accent);
      doc.fillColor('#4b5563').fontSize(10).font('Helvetica').text('Subtotal:', tx, y);
      doc.fillColor('#111827').font('Helvetica-Bold').text(`₹${parseFloat(invoice.subtotal).toFixed(2)}`, tx + 85, y, { width: 67, align: 'right' }); y += 22;
      if (invoice.tax_rate > 0) {
        doc.fillColor('#4b5563').font('Helvetica').text(`Tax (${invoice.tax_rate}%):`, tx, y);
        doc.fillColor('#111827').font('Helvetica-Bold').text(`₹${parseFloat(invoice.tax_amount).toFixed(2)}`, tx + 85, y, { width: 67, align: 'right' }); y += 22;
      }
      if (invoice.discount > 0) {
        doc.fillColor('#4b5563').font('Helvetica').text('Discount:', tx, y);
        doc.fillColor('#dc2626').font('Helvetica-Bold').text(`-₹${parseFloat(invoice.discount).toFixed(2)}`, tx + 85, y, { width: 67, align: 'right' }); y += 22;
      }
      y += 8; drawRect(tx - 10, y - 6, 172, 38, template.primary);
      doc.fillColor('#ffffff').fontSize(13).font('Helvetica-Bold').text('AMOUNT DUE:', tx, y + 8);
      doc.fontSize(16).text(`₹${parseFloat(invoice.total_amount).toFixed(2)}`, tx + 85, y + 8, { width: 67, align: 'right' });

      // Notes & Terms
      if (invoice.notes) {
        y += 50; doc.fillColor(template.primary).fontSize(10).font('Helvetica-Bold').text('📝 NOTES', 70, y);
        y += 18; doc.fillColor('#4b5563').fontSize(8.5).font('Helvetica').text(invoice.notes, 70, y, { width: 480 });
      }
      if (invoice.terms) {
        y = invoice.notes ? y + 30 : y + 50;
        doc.fillColor(template.primary).fontSize(10).font('Helvetica-Bold').text('📋 TERMS & CONDITIONS', 70, y);
        y += 18; doc.fillColor('#4b5563').fontSize(8.5).font('Helvetica').text(invoice.terms, 70, y, { width: 480 });
      }

      // Footer
      doc.moveTo(55, 780).lineTo(557, 780).strokeColor(template.accent).lineWidth(1).stroke();
      doc.fontSize(9).fillColor(template.primary).font('Helvetica-Bold').text('Thank you for your business!', 50, 790, { align: 'center', width: 512 });
      doc.fontSize(7).fillColor('#9ca3af').font('Helvetica').text(`Generated on ${new Date().toLocaleDateString()}`, 50, 802, { align: 'center', width: 512 });

      doc.end();
      stream.on('finish', () => resolve(`/invoices/${fileName}`));
      stream.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
};

const getTemplates = () => Object.entries(templates).map(([id, t]) => ({ id: parseInt(id), name: t.name, isPremium: parseInt(id) > 1 }));

module.exports = { generateInvoicePDF, getTemplates };
