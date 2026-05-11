import { Router } from 'express';
import {
  applyLoan,
  downloadReportPdf,
  exportCsv,
  getHistory,
  getStats,
} from '../controllers/loanController.js';
import { requireAuth } from '../middleware/auth.js';
import { loanApplyValidators, loanHistoryValidators } from '../middleware/validateLoan.js';

const router = Router();

router.post('/apply', requireAuth, loanApplyValidators, applyLoan);
router.get('/history', requireAuth, loanHistoryValidators, getHistory);
router.get('/stats', requireAuth, getStats);
router.get('/export/csv', requireAuth, exportCsv);
router.get('/:id/report/pdf', requireAuth, downloadReportPdf);

export default router;
