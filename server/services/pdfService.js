import PDFDocument from 'pdfkit';

export function buildLoanReportPdfBuffer(application) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(20).text('Loan Evaluation Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).fillColor('#666').text(`Generated: ${new Date().toISOString()}`, { align: 'center' });
    doc.fillColor('#000');
    doc.moveDown(2);

    const rows = [
      ['Applicant', application.applicantName],
      ['Monthly Income', application.monthlyIncome],
      ['Monthly Expense', application.monthlyExpense],
      ['Existing Loans', application.existingLoans],
      ['Credit History (months)', application.creditHistoryMonths],
      ['Defaults', application.defaults],
      ['Requested Amount', application.requestedLoanAmount],
      ['Tenure (months)', application.tenureMonths],
      ['DTI %', application.dtiRatio],
      ['EMI', application.emi],
      ['Affordability', application.affordability],
      ['Credit Score', application.creditScore],
      ['Risk Category', application.riskCategory],
      ['Decision', application.decision],
    ];

    doc.fontSize(12);
    rows.forEach(([k, v]) => {
      doc.text(`${k}:`, { continued: true, width: 200 });
      doc.text(String(v));
      doc.moveDown(0.4);
    });

    doc.moveDown();
    doc.fontSize(12).text('Reasons & transparency', { underline: true });
    doc.moveDown(0.5);
    (application.reasons || []).forEach((r, i) => {
      doc.fontSize(11).text(`${i + 1}. ${r}`);
      doc.moveDown(0.3);
    });

    doc.end();
  });
}
