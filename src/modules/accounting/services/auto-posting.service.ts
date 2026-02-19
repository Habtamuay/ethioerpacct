import pool from "../../../shared/database";
import { postJournalEntriesToLedger } from "../ledger/ledger.service";

/**
 * Automatically post a transaction using posting rules.
 * For simplicity, transactionId here refers to a posting_rules.id
 */
export async function autoPostTransaction(transactionId: number) {
  const ruleRes = await pool.query(
    "SELECT * FROM posting_rules WHERE id = $1",
    [transactionId]
  );
  if (ruleRes.rowCount === 0) {
    throw new Error(`Posting rule ${transactionId} not found`);
  }
  const rule = ruleRes.rows[0];

  // Example: assume we have an amount to post (in real app, fetch from invoice/bill)
  const amount = 1000; // placeholder

  // Look up debit and credit accounts by code
  const debitAcctRes = await pool.query(
    "SELECT id FROM accounts WHERE code = $1",
    [rule.debit_account]
  );
  const creditAcctRes = await pool.query(
    "SELECT id FROM accounts WHERE code = $1",
    [rule.credit_account]
  );

  if (debitAcctRes.rowCount === 0 || creditAcctRes.rowCount === 0) {
    throw new Error("Invalid accounts in posting rule");
  }

  const debitAccountId = debitAcctRes.rows[0].id;
  const creditAccountId = creditAcctRes.rows[0].id;

  // Insert journal entries
  await pool.query(
    "INSERT INTO journal_entries (account_id, debit, credit, description) VALUES ($1, $2, $3, $4)",
    [debitAccountId, amount, 0, rule.name]
  );
  await pool.query(
    "INSERT INTO journal_entries (account_id, debit, credit, description) VALUES ($1, $2, $3, $4)",
    [creditAccountId, 0, amount, rule.name]
  );

  // Update ledger balances
  await postJournalEntriesToLedger([
    { account_id: debitAccountId, debit: amount, credit: 0 },
    { account_id: creditAccountId, debit: 0, credit: amount },
  ]);

  return { message: `Transaction posted using rule ${rule.name}` };
}


