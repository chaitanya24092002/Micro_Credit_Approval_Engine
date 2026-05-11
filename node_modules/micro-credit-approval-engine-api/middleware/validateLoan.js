import { body, query, validationResult } from 'express-validator';

export function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
}

export const loanApplyValidators = [
  body('applicantName').trim().notEmpty().withMessage('Applicant name is required'),
  body('monthlyIncome').isFloat({ min: 0 }).withMessage('Monthly income must be a non-negative number'),
  body('monthlyExpense').isFloat({ min: 0 }).withMessage('Monthly expense must be a non-negative number'),
  body('existingLoans').isInt({ min: 0 }).withMessage('Existing loans must be a non-negative integer'),
  body('creditHistoryMonths').isInt({ min: 0 }).withMessage('Credit history must be a non-negative integer'),
  body('defaults').isInt({ min: 0 }).withMessage('Defaults must be a non-negative integer'),
  body('requestedLoanAmount').isFloat({ min: 0 }).withMessage('Requested amount must be non-negative'),
  body('tenureMonths').isInt({ min: 1 }).withMessage('Tenure must be at least 1 month'),
  body('monthlyIncome').custom((value, { req }) => {
    if (Number(value) === 0 && Number(req.body.monthlyExpense) > 0) {
      throw new Error('Monthly income cannot be zero when expenses are provided');
    }
    return true;
  }),
  handleValidationErrors,
];

export const loanHistoryValidators = [
  query('search').optional().isString(),
  query('decision').optional().isIn(['Approved', 'Rejected', 'Manual Review', 'all']),
  query('riskCategory').optional().isIn(['Low Risk', 'Medium Risk', 'High Risk', 'all']),
  handleValidationErrors,
];

export const ruleUpdateValidators = [
  body('incomeThreshold').optional().isFloat({ min: 0 }),
  body('dtiThreshold').optional().isFloat({ min: 0, max: 100 }),
  body('defaultThreshold').optional().isFloat({ min: 0 }),
  body('minimumCreditHistory').optional().isInt({ min: 0 }),
  body('annualInterestRate').optional().isFloat({ min: 0, max: 100 }),
  body('scoreWeights').optional().isObject(),
  handleValidationErrors,
];
