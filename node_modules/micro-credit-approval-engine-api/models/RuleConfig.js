import mongoose from 'mongoose';

const scoreWeightsSchema = new mongoose.Schema(
  {
    startingScore: { type: Number, default: 300 },
    maxScore: { type: Number, default: 900 },
    incomeAboveHigh: { type: Number, default: 200 },
    incomeHighThreshold: { type: Number, default: 50000 },
    incomeMidBandPoints: { type: Number, default: 150 },
    incomeMidLowThreshold: { type: Number, default: 30000 },
    creditHistoryLongMonths: { type: Number, default: 24 },
    creditHistoryLongPoints: { type: Number, default: 150 },
    noDefaultsPoints: { type: Number, default: 150 },
    lowDtiThreshold: { type: Number, default: 30 },
    lowDtiPoints: { type: Number, default: 100 },
    noExistingLoansPoints: { type: Number, default: 50 },
    approvalApprovedMin: { type: Number, default: 700 },
    approvalManualMin: { type: Number, default: 600 },
    riskLowMin: { type: Number, default: 750 },
    riskMediumMin: { type: Number, default: 600 },
  },
  { _id: false }
);

const ruleConfigSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'default', unique: true },
    incomeThreshold: { type: Number, default: 15000 },
    dtiThreshold: { type: Number, default: 45 },
    defaultThreshold: { type: Number, default: 1 },
    minimumCreditHistory: { type: Number, default: 6 },
    annualInterestRate: { type: Number, default: 12 },
    scoreWeights: { type: scoreWeightsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export const RuleConfig = mongoose.model('RuleConfig', ruleConfigSchema);
