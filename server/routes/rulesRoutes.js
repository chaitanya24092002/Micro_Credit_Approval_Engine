import { Router } from 'express';
import { listRules, updateRule } from '../controllers/rulesController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { ruleUpdateValidators } from '../middleware/validateLoan.js';

const router = Router();

router.get('/', requireAuth, listRules);
router.put('/:id', requireAuth, requireAdmin, ruleUpdateValidators, updateRule);

export default router;
