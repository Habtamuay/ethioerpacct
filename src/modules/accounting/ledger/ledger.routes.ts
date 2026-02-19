import { Router } from 'express';
import { ledgerController } from './ledger.controller';

const router = Router();

// Base routes
router.get('/', ledgerController.getAll);
router.get('/with-details', ledgerController.getWithDetails);
router.get('/trial-balance', ledgerController.getTrialBalance);
router.get('/account-balances', ledgerController.getAccountBalances);
router.get('/date-range', ledgerController.getByDateRange);
router.get('/account/:accountId', ledgerController.getByAccount);

export default router;