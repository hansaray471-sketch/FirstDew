const PDFDocument = require('pdfkit');

exports.generateCatalogPDF = (collection, products, stream) => {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  doc.pipe(stream);

  // Header
  doc.rect(0, 0, doc.page.width, 80).fill('#D10000');
  doc.fillColor('#ffffff').fontSize(28).font('Helvetica-Bold')
    .text('FIRSTDEW', 40, 20, { align: 'center' });
  doc.fontSize(12).font('Helvetica')
    .text(`${collection.name} — ${collection.season} ${collection.year}`, 40, 52, { align: 'center' });

  doc.moveDown(3);

  if (!products.length) {
    doc.fillColor('#333').fontSize(14).text('No products found in this collection.', { align: 'center' });
    doc.end();
    return;
  }

  products.forEach((p, i) => {
    if (i > 0 && i % 2 === 0) doc.addPage();

    doc.fillColor('#111').fontSize(13).font('Helvetica-Bold').text(p.title);
    doc.fillColor('#555').fontSize(10).font('Helvetica').text(`SKU: ${p.sku}  |  Category: ${p.category?.name || '—'}`);
    doc.fillColor('#D10000').fontSize(11).text(`Dealer Price: ₹${p.dealerPrice}   MRP: ₹${p.mrp}`);

    const sizes = p.sizes.map(s => s.label).join(', ');
    if (sizes) doc.fillColor('#333').fontSize(10).text(`Sizes: ${sizes}`);

    doc.moveDown(0.8);
    doc.strokeColor('#e0e0e0').lineWidth(0.5).moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.5);
  });

  // Footer
  const pageCount = doc.bufferedPageRange().count;
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    doc.fillColor('#999').fontSize(8)
      .text(`FirstDew Garments  |  Page ${i + 1} of ${pageCount}`, 40, doc.page.height - 30, { align: 'center' });
  }

  doc.end();
};
