import { LoanApplication } from '../models/LoanApplication.js';
import { evaluateApplication, getActiveRuleConfig } from '../services/ruleEngine.js';
import { buildLoanReportPdfBuffer } from '../services/pdfService.js';

export async function applyLoan(req, res, next) {
  try {
    const ruleConfig = await getActiveRuleConfig();
    const input = req.body;
    const evaluation = evaluateApplication(input, ruleConfig);

    const doc = await LoanApplication.create({
      applicantName: input.applicantName,
      monthlyIncome: input.monthlyIncome,
      monthlyExpense: input.monthlyExpense,
      existingLoans: input.existingLoans,
      creditHistoryMonths: input.creditHistoryMonths,
      defaults: input.defaults,
      requestedLoanAmount: input.requestedLoanAmount,
      tenureMonths: input.tenureMonths,
      dtiRatio: evaluation.dtiRatio,
      emi: evaluation.emi,
      affordability: evaluation.affordability,
      creditScore: evaluation.creditScore,
      riskCategory: evaluation.riskCategory,
      decision: evaluation.decision,
      reasons: evaluation.reasons,
      evaluatedByUser: req.user?.id || null,
    });

    res.status(201).json({
      success: true,
      data: doc,
    });
  } catch (err) {
    next(err);
  }
}

export async function getHistory(req, res, next) {
  try {
    const { search, decision, riskCategory } = req.query;
    const filter = {};

    if (decision && decision !== 'all') filter.decision = decision;
    if (riskCategory && riskCategory !== 'all') filter.riskCategory = riskCategory;
    if (search && String(search).trim()) {
      filter.$or = [
        { applicantName: new RegExp(String(search).trim(), 'i') },
      ];
    }

    const items = await LoanApplication.find(filter).sort({ createdAt: -1 }).limit(500).lean();

    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function getStats(req, res, next) {
  try {
    const [total, approved, rejected, highRisk] = await Promise.all([
      LoanApplication.countDocuments(),
      LoanApplication.countDocuments({ decision: 'Approved' }),
      LoanApplication.countDocuments({ decision: 'Rejected' }),
      LoanApplication.countDocuments({ riskCategory: 'High Risk' }),
    ]);

    const byRisk = await LoanApplication.aggregate([
      { $group: { _id: '$riskCategory', count: { $sum: 1 } } },
    ]);
    const byDecision = await LoanApplication.aggregate([
      { $group: { _id: '$decision', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        totalApplications: total,
        approvedLoans: approved,
        rejectedLoans: rejected,
        highRiskUsers: highRisk,
        byRisk,
        byDecision,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function exportCsv(req, res, next) {
  try {
    const rows = await LoanApplication.find().sort({ createdAt: -1 }).lean();
    const header = [
      'id',
      'applicantName',
      'monthlyIncome',
      'monthlyExpense',
      'existingLoans',
      'creditHistoryMonths',
      'defaults',
      'requestedLoanAmount',
      'tenureMonths',
      'dtiRatio',
      'emi',
      'affordability',
      'creditScore',
      'riskCategory',
      'decision',
      'createdAt',
    ];
    const escape = (v) => {
      if (v == null) return '';
      const s = String(v);
      if (s.includes('"') || s.includes(',') || s.includes('\n')) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    const lines = [header.join(',')];
    for (const r of rows) {
      const flat = [
        r._id,
        r.applicantName,
        r.monthlyIncome,
        r.monthlyExpense,
        r.existingLoans,
        r.creditHistoryMonths,
        r.defaults,
        r.requestedLoanAmount,
        r.tenureMonths,
        r.dtiRatio,
        r.emi,
        r.affordability,
        r.creditScore,
        r.riskCategory,
        r.decision,
        r.createdAt,
      ];
      lines.push(flat.map(escape).join(','));
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="loan-applications.csv"');
    res.send(lines.join('\n'));
  } catch (err) {
    next(err);
  }
}

export async function downloadReportPdf(req, res, next) {
  try {
    const appDoc = await LoanApplication.findById(req.params.id);
    if (!appDoc) {
      res.status(404);
      return next(new Error('Application not found'));
    }
    const buffer = await buildLoanReportPdfBuffer(appDoc.toObject());
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="loan-report-${appDoc._id}.pdf"`);
    res.send(buffer);
  } catch (err) {
    next(err);
  }
}
