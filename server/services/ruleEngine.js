import { RuleConfig } from '../models/RuleConfig.js';

function monthlyRateFromAnnual(annualPercent) {
  return annualPercent / 100 / 12;
}

export function calculateDTI(monthlyIncome, monthlyExpense) {
  if (!monthlyIncome || monthlyIncome <= 0) return 0;
  return (monthlyExpense / monthlyIncome) * 100;
}

export function calculateEMI(principal, annualRatePercent, tenureMonths) {
  if (!tenureMonths || tenureMonths <= 0) return 0;
  if (!principal || principal <= 0) return 0;
  const r = monthlyRateFromAnnual(annualRatePercent);
  if (r === 0) return principal / tenureMonths;
  const pow = (1 + r) ** tenureMonths;
  return (principal * r * pow) / (pow - 1);
}

export function calculateAffordability(monthlyIncome, monthlyExpense, emi) {
  const disposable = monthlyIncome - monthlyExpense;
  if (disposable >= emi * 1.2) return 'Comfortable';
  if (disposable >= emi) return 'Adequate';
  return 'Insufficient';
}

function scoreFromBands(rawScore, weights) {
  if (rawScore >= weights.riskLowMin) return 'Low Risk';
  if (rawScore >= weights.riskMediumMin) return 'Medium Risk';
  return 'High Risk';
}

function decisionFromScore(score, weights) {
  if (score >= weights.approvalApprovedMin) return 'Approved';
  if (score >= weights.approvalManualMin) return 'Manual Review';
  return 'Rejected';
}

export async function getActiveRuleConfig() {
  let config = await RuleConfig.findOne({ name: 'default' });
  if (!config) {
    config = await RuleConfig.create({ name: 'default' });
  }
  return config;
}

function mergeWeights(scoreWeightsDoc) {
  const w = scoreWeightsDoc?.toObject?.() ?? scoreWeightsDoc ?? {};
  return {
    startingScore: w.startingScore ?? 300,
    maxScore: w.maxScore ?? 900,
    incomeAboveHigh: w.incomeAboveHigh ?? 200,
    incomeHighThreshold: w.incomeHighThreshold ?? 50000,
    incomeMidBandPoints: w.incomeMidBandPoints ?? 150,
    incomeMidLowThreshold: w.incomeMidLowThreshold ?? 30000,
    creditHistoryLongMonths: w.creditHistoryLongMonths ?? 24,
    creditHistoryLongPoints: w.creditHistoryLongPoints ?? 150,
    noDefaultsPoints: w.noDefaultsPoints ?? 150,
    lowDtiThreshold: w.lowDtiThreshold ?? 30,
    lowDtiPoints: w.lowDtiPoints ?? 100,
    noExistingLoansPoints: w.noExistingLoansPoints ?? 50,
    approvalApprovedMin: w.approvalApprovedMin ?? 700,
    approvalManualMin: w.approvalManualMin ?? 600,
    riskLowMin: w.riskLowMin ?? 750,
    riskMediumMin: w.riskMediumMin ?? 600,
  };
}

export function evaluateApplication(input, ruleConfig) {
  const {
    monthlyIncome,
    monthlyExpense,
    existingLoans,
    creditHistoryMonths,
    defaults,
    requestedLoanAmount,
    tenureMonths,
  } = input;

  const weights = mergeWeights(ruleConfig.scoreWeights);
  const annualRate = ruleConfig.annualInterestRate ?? 12;

  const dtiRatio = Number(calculateDTI(monthlyIncome, monthlyExpense).toFixed(2));
  const emi = Number(calculateEMI(requestedLoanAmount, annualRate, tenureMonths).toFixed(2));
  const affordability = calculateAffordability(monthlyIncome, monthlyExpense, emi);

  const reasons = [];
  let hardReject = false;

  if (defaults > ruleConfig.defaultThreshold) {
    hardReject = true;
    reasons.push(
      `Defaults (${defaults}) exceed allowed threshold (${ruleConfig.defaultThreshold}).`
    );
  }
  if (creditHistoryMonths < ruleConfig.minimumCreditHistory) {
    hardReject = true;
    reasons.push(
      `Credit history (${creditHistoryMonths} months) is below minimum (${ruleConfig.minimumCreditHistory} months).`
    );
  }
  if (monthlyIncome < ruleConfig.incomeThreshold) {
    hardReject = true;
    reasons.push(
      `Monthly income is below minimum threshold (${ruleConfig.incomeThreshold}).`
    );
  }

  let score = weights.startingScore;

  if (monthlyIncome > weights.incomeHighThreshold) {
    score += weights.incomeAboveHigh;
    reasons.push(`Income tier: above ${weights.incomeHighThreshold} (+${weights.incomeAboveHigh}).`);
  } else if (monthlyIncome >= weights.incomeMidLowThreshold) {
    score += weights.incomeMidBandPoints;
    reasons.push(
      `Income tier: between ${weights.incomeMidLowThreshold} and ${weights.incomeHighThreshold} (+${weights.incomeMidBandPoints}).`
    );
  }

  if (creditHistoryMonths > weights.creditHistoryLongMonths) {
    score += weights.creditHistoryLongPoints;
    reasons.push(
      `Long credit history (>${weights.creditHistoryLongMonths} months) (+${weights.creditHistoryLongPoints}).`
    );
  }

  if (defaults === 0) {
    score += weights.noDefaultsPoints;
    reasons.push(`No reported defaults (+${weights.noDefaultsPoints}).`);
  }

  if (dtiRatio < weights.lowDtiThreshold) {
    score += weights.lowDtiPoints;
    reasons.push(`DTI below ${weights.lowDtiThreshold}% (+${weights.lowDtiPoints}).`);
  }

  if (existingLoans === 0) {
    score += weights.noExistingLoansPoints;
    reasons.push(`No existing loans (+${weights.noExistingLoansPoints}).`);
  }

  score = Math.min(weights.maxScore, Math.round(score));

  let riskCategory = scoreFromBands(score, weights);
  if (dtiRatio > ruleConfig.dtiThreshold) {
    riskCategory = 'High Risk';
    reasons.push(
      `DTI (${dtiRatio.toFixed(2)}%) exceeds ${ruleConfig.dtiThreshold}% — flagged as high risk.`
    );
  }

  let decision = decisionFromScore(score, weights);
  if (hardReject) {
    decision = 'Rejected';
    reasons.unshift('Application failed mandatory credit policy checks.');
  } else {
    reasons.push(`Computed credit score: ${score} (capped at ${weights.maxScore}).`);
    reasons.push(`Affordability assessment: ${affordability} (disposable vs EMI).`);
    reasons.push(
      `Automated decision based on score bands: Approved ≥${weights.approvalApprovedMin}, Manual ${weights.approvalManualMin}–${weights.approvalApprovedMin - 1}, Rejected <${weights.approvalManualMin}.`
    );
  }

  return {
    dtiRatio,
    emi,
    affordability,
    creditScore: score,
    riskCategory,
    decision,
    reasons: [...new Set(reasons)],
  };
}
