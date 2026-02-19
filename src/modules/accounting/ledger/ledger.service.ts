import pool from "../../../shared/database";
import { PoolClient } from "pg";
import { LedgerEntry } from "./ledger.types";
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Fetch all ledger entries ordered by date ascending.
 * Fixed column names to match database schema (camelCase)
 */
export async function getLedger(): Promise<LedgerEntry[]> {
  const result = await pool.query(
    `SELECT id, date,
            "accountId" AS account_id,
            debit::double precision AS debit,
            credit::double precision AS credit,
            balance::double precision AS balance
     FROM ledger
     ORDER BY date ASC, id ASC`
  );

  return result.rows.map((r: any) => ({
    id: r.id,
    date: r.date,
    account_id: r.account_id || "0",
    debit: r.debit !== null && r.debit !== undefined ? Number(r.debit) : 0,
    credit: r.credit !== null && r.credit !== undefined ? Number(r.credit) : 0,
    balance: r.balance !== null && r.balance !== undefined ? Number(r.balance) : 0,
  }));
}

/**
 * Get all ledger entries with related data using Prisma
 */
export async function getLedgerWithDetails() {
  try {
    return await prisma.ledger.findMany({
      include: {
        account: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true
          }
        },
        journalEntry: {
          select: {
            id: true,
            entryNumber: true,
            description: true,
            date: true
          }
        }
      },
      orderBy: [
        { date: 'asc' },
        { postedAt: 'asc' }
      ]
    });
  } catch (error) {
    console.error('Error fetching ledger with details:', error);
    throw error;
  }
}

/**
 * Get ledger entries for a specific account using Prisma
 */
export async function getLedgerByAccount(accountId: string) {
  return await prisma.ledger.findMany({
    where: { accountId },
    include: {
      journalEntry: {
        select: {
          entryNumber: true,
          description: true
        }
      }
    },
    orderBy: { date: 'asc' }
  });
}

/**
 * Get ledger entries for a date range using Prisma
 */
export async function getLedgerByDateRange(startDate: Date, endDate: Date) {
  return await prisma.ledger.findMany({
    where: {
      date: {
        gte: startDate,
        lte: endDate
      }
    },
    include: {
      account: {
        select: {
          code: true,
          name: true,
          type: true
        }
      },
      journalEntry: {
        select: {
          entryNumber: true,
          description: true
        }
      }
    },
    orderBy: [
      { date: 'asc' },
      { account: { code: 'asc' } }
    ]
  });
}

/**
 * Get trial balance as of a date using Prisma
 */
export async function getTrialBalance(asOfDate: Date) {
  const accounts = await prisma.account.findMany({
    include: {
      ledgerEntries: {
        where: {
          date: {
            lte: asOfDate
          }
        }
      }
    },
    orderBy: {
      code: 'asc'
    }
  });

  let totalDebits = 0;
  let totalCredits = 0;

  const trialBalance = accounts.map(account => {
    const balance = account.ledgerEntries.reduce(
      (sum, entry) => sum + (entry.debit - entry.credit), 
      0
    );
    
    const debitBalance = balance > 0 ? balance : 0;
    const creditBalance = balance < 0 ? -balance : 0;
    
    totalDebits += debitBalance;
    totalCredits += creditBalance;

    return {
      accountCode: account.code,
      accountName: account.name,
      accountType: account.type,
      debitBalance,
      creditBalance
    };
  });

  return {
    accounts: trialBalance,
    totals: {
      totalDebits,
      totalCredits,
      difference: totalDebits - totalCredits
    }
  };
}

/**
 * Get account balances using Prisma
 */
export async function getAccountBalances(asOfDate?: Date) {
  const date = asOfDate || new Date();
  
  const accounts = await prisma.account.findMany({
    include: {
      ledgerEntries: {
        where: {
          date: {
            lte: date
          }
        }
      }
    }
  });

  return accounts.map(account => ({
    accountId: account.id,
    accountCode: account.code,
    accountName: account.name,
    accountType: account.type,
    balance: account.ledgerEntries.reduce(
      (sum, entry) => sum + (entry.debit - entry.credit), 
      0
    )
  }));
}

/**
 * Post a single ledger row for a given account.
 */
export async function postToLedger(
  accountId: string,
  debit: number,
  credit: number,
  client?: PoolClient
): Promise<void> {
  const useExternalClient = Boolean(client);
  let localClient: PoolClient | undefined;

  try {
    if (!useExternalClient) {
      localClient = await pool.connect();
      client = localClient;
    }

    const debitNum = Number(debit) || 0;
    const creditNum = Number(credit) || 0;

    const acctRes = await client!.query(
      "SELECT type FROM accounts WHERE id = $1",
      [accountId]
    );
    if (acctRes.rowCount === 0) {
      throw new Error(`Account with id ${accountId} not found`);
    }
    const acctType: string = acctRes.rows[0].type;

    const prevRes = await client!.query(
      'SELECT balance FROM ledger WHERE "accountId" = $1 ORDER BY date DESC, id DESC LIMIT 1',
      [accountId]
    );
    const prevBalance = prevRes.rowCount ? Number(prevRes.rows[0].balance) : 0;

    const assetExpenseTypes = ["ASSET", "EXPENSE", "Asset", "Expense"];
    const isAssetExpense = assetExpenseTypes.includes(acctType);

    const newBalance = isAssetExpense
      ? prevBalance + debitNum - creditNum
      : prevBalance + creditNum - debitNum;

    await client!.query(
      'INSERT INTO ledger ("accountId", debit, credit, balance, date) VALUES ($1, $2, $3, $4, NOW())',
      [accountId, debitNum, creditNum, newBalance]
    );
  } finally {
    if (localClient) {
      localClient.release();
    }
  }
}

/**
 * Post multiple journal entries to ledger inside a single transaction.
 */
export async function postJournalEntriesToLedger(
  entries: { account_id: string; debit: number; credit: number }[]
): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    for (const e of entries) {
      await postToLedger(e.account_id, e.debit, e.credit, client);
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Create ledger entries when posting a journal using Prisma
 */
export async function createLedgerFromJournal(journalEntryId: string) {
  return await prisma.$transaction(async (tx) => {
    const journal = await tx.journalEntry.findUnique({
      where: { id: journalEntryId },
      include: { 
        lines: {
          include: {
            account: true
          }
        }
      }
    });

    if (!journal) throw new Error('Journal entry not found');
    if (journal.posted) throw new Error('Journal already posted');

    const totalDebits = journal.lines.reduce((sum, line) => sum + line.debit, 0);
    const totalCredits = journal.lines.reduce((sum, line) => sum + line.credit, 0);
    
    if (Math.abs(totalDebits - totalCredits) > 0.01) {
      throw new Error(`Journal is not balanced: Debits ${totalDebits} vs Credits ${totalCredits}`);
    }

    const ledgerEntries = [];
    for (const line of journal.lines) {
      const lastLedger = await tx.ledger.findFirst({
        where: { accountId: line.accountId },
        orderBy: { date: 'desc' }
      });

      const previousBalance = lastLedger?.balance || 0;
      const newBalance = previousBalance + (line.debit - line.credit);

      const ledgerEntry = await tx.ledger.create({
        data: {
          journalEntryId: journal.id,
          journalLineId: line.id,
          accountId: line.accountId,
          date: journal.date,
          description: line.description || journal.description || '',
          debit: line.debit,
          credit: line.credit,
          balance: newBalance,
          postedAt: new Date()
        }
      });
      ledgerEntries.push(ledgerEntry);
    }

    await tx.journalEntry.update({
      where: { id: journalEntryId },
      data: { posted: true }
    });

    return ledgerEntries;
  });
}

/**
 * Combined function that can be used by the posting service
 */
export const ledgerService = {
  getLedger,
  postToLedger,
  postJournalEntriesToLedger,
  getLedgerWithDetails,
  getLedgerByAccount,
  getLedgerByDateRange,
  getTrialBalance,
  getAccountBalances,
  createLedgerFromJournal
};