import mongoose from 'mongoose';

const loanApplicationSchema = new mongoose.Schema(
  {
    applicantName: { type: String, required: true, trim: true },
    monthlyIncome: { type: Number, required: true },
    monthlyExpense: { type: Number, required: true },
    existingLoans: { type: Number, required: true, default: 0 },
    creditHistoryMonths: { type: Number, required: true },
    defaults: { type: Number, required: true, default: 0 },
    requestedLoanAmount: { type: Number, required: true },
    tenureMonths: { type: Number, required: true },
    dtiRatio: { type: Number, required: true },
    emi: { type: Number, required: true },
    affordability: {
      type: String,
      enum: ['Comfortable', 'Adequate', 'Insufficient'],
      required: true,
    },
    creditScore: { type: Number, required: true },
    riskCategory: {
      type: String,
      enum: ['Low Risk', 'Medium Risk', 'High Risk'],
      required: true,
    },
    decision: {
      type: String,
      enum: ['Approved', 'Rejected', 'Manual Review'],
      required: true,
    },
    reasons: [{ type: String }],
    evaluatedByUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

loanApplicationSchema.index({ applicantName: 'text' });
loanApplicationSchema.index({ createdAt: -1 });
loanApplicationSchema.index({ decision: 1 });
loanApplicationSchema.index({ riskCategory: 1 });

export const LoanApplication = mongoose.model('LoanApplication', loanApplicationSchema);
