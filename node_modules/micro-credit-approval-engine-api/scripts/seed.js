import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { RuleConfig } from '../models/RuleConfig.js';
import { LoanApplication } from '../models/LoanApplication.js';
import { User } from '../models/User.js';
import { evaluateApplication } from '../services/ruleEngine.js';

async function seed() {
  await connectDB();

  await RuleConfig.deleteMany({ name: 'default' });
  const ruleConfig = await RuleConfig.create({ name: 'default' });

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@microcredit.demo';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin12345!';
  const userEmail = process.env.SEED_USER_EMAIL || 'lender@microcredit.demo';
  const userPassword = process.env.SEED_USER_PASSWORD || 'Lender12345!';

  await User.deleteMany({ email: { $in: [adminEmail, userEmail] } });
  const adminHash = await User.hashPassword(adminPassword);
  const userHash = await User.hashPassword(userPassword);
  await User.create([
    { name: 'Demo Admin', email: adminEmail, passwordHash: adminHash, role: 'admin' },
    { name: 'Demo Lender', email: userEmail, passwordHash: userHash, role: 'user' },
  ]);

  await LoanApplication.deleteMany({ applicantName: /^Demo / });

  const samples = [
    {
      applicantName: 'Demo Priya Sharma',
      monthlyIncome: 62000,
      monthlyExpense: 18000,
      existingLoans: 0,
      creditHistoryMonths: 36,
      defaults: 0,
      requestedLoanAmount: 400000,
      tenureMonths: 36,
    },
    {
      applicantName: 'Demo Rahul Verma',
      monthlyIncome: 28000,
      monthlyExpense: 15000,
      existingLoans: 1,
      creditHistoryMonths: 18,
      defaults: 0,
      requestedLoanAmount: 150000,
      tenureMonths: 24,
    },
    {
      applicantName: 'Demo Anita Das',
      monthlyIncome: 12000,
      monthlyExpense: 9000,
      existingLoans: 2,
      creditHistoryMonths: 8,
      defaults: 2,
      requestedLoanAmount: 80000,
      tenureMonths: 18,
    },
    {
      applicantName: 'Demo Vikram Singh',
      monthlyIncome: 45000,
      monthlyExpense: 32000,
      existingLoans: 1,
      creditHistoryMonths: 30,
      defaults: 0,
      requestedLoanAmount: 500000,
      tenureMonths: 48,
    },
  ];

  for (const s of samples) {
    const ev = evaluateApplication(s, ruleConfig);
    await LoanApplication.create({
      ...s,
      dtiRatio: ev.dtiRatio,
      emi: ev.emi,
      affordability: ev.affordability,
      creditScore: ev.creditScore,
      riskCategory: ev.riskCategory,
      decision: ev.decision,
      reasons: ev.reasons,
    });
  }

  // eslint-disable-next-line no-console
  console.log('Seed complete.');
  // eslint-disable-next-line no-console
  console.log(`Admin: ${adminEmail} / ${adminPassword}`);
  // eslint-disable-next-line no-console
  console.log(`User:  ${userEmail} / ${userPassword}`);
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
