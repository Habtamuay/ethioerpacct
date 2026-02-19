import { Request, Response } from 'express';
import * as ledgerService from './ledger.service';

export const ledgerController = {
  // GET /api/accounting/ledger
  async getAll(req: Request, res: Response) {
    try {
      console.log('Fetching ledger entries...');
      const ledger = await ledgerService.getLedger();
      console.log(`Found ${ledger.length} ledger entries`);
      res.json(ledger);
    } catch (error) {
      console.error('Error fetching ledger:', error);
      res.status(500).json({ error: 'Failed to fetch ledger' });
    }
  },

  // GET /api/accounting/ledger/with-details
  async getWithDetails(req: Request, res: Response) {
    try {
      const ledger = await ledgerService.getLedgerWithDetails();
      res.json(ledger);
    } catch (error) {
      console.error('Error fetching ledger with details:', error);
      res.status(500).json({ error: 'Failed to fetch ledger with details' });
    }
  },

  // GET /api/accounting/ledger/account/:accountId
  async getByAccount(req: Request, res: Response) {
    try {
      const { accountId } = req.params;
      
      if (!accountId || Array.isArray(accountId)) {
        return res.status(400).json({ error: 'Invalid account ID format' });
      }

      const ledger = await ledgerService.getLedgerByAccount(accountId);
      res.json(ledger);
    } catch (error) {
      console.error('Error fetching ledger by account:', error);
      res.status(500).json({ error: 'Failed to fetch ledger by account' });
    }
  },

  // GET /api/accounting/ledger/date-range
  async getByDateRange(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        return res.status(400).json({ error: 'startDate and endDate are required' });
      }

      if (Array.isArray(startDate) || Array.isArray(endDate)) {
        return res.status(400).json({ error: 'Invalid date format' });
      }

      const ledger = await ledgerService.getLedgerByDateRange(
        new Date(startDate as string),
        new Date(endDate as string)
      );
      res.json(ledger);
    } catch (error) {
      console.error('Error fetching ledger by date range:', error);
      res.status(500).json({ error: 'Failed to fetch ledger by date range' });
    }
  },

  // GET /api/accounting/ledger/trial-balance
  async getTrialBalance(req: Request, res: Response) {
    try {
      const { asOfDate } = req.query;
      
      let date: Date;
      if (asOfDate) {
        if (Array.isArray(asOfDate)) {
          return res.status(400).json({ error: 'Invalid date format' });
        }
        date = new Date(asOfDate as string);
      } else {
        date = new Date();
      }

      const trialBalance = await ledgerService.getTrialBalance(date);
      res.json(trialBalance);
    } catch (error) {
      console.error('Error calculating trial balance:', error);
      res.status(500).json({ error: 'Failed to calculate trial balance' });
    }
  },

  // GET /api/accounting/ledger/account-balances
  async getAccountBalances(req: Request, res: Response) {
    try {
      const { asOfDate } = req.query;
      
      let date: Date | undefined;
      if (asOfDate) {
        if (Array.isArray(asOfDate)) {
          return res.status(400).json({ error: 'Invalid date format' });
        }
        date = new Date(asOfDate as string);
      }

      const balances = await ledgerService.getAccountBalances(date);
      res.json(balances);
    } catch (error) {
      console.error('Error fetching account balances:', error);
      res.status(500).json({ error: 'Failed to fetch account balances' });
    }
  }
};