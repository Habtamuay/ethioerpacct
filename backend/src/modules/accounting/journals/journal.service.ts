// src/modules/accounting/journals/journal.service.ts
import pool from "../../../shared/database";
import { JournalEntry } from "./journal.types";

export async function getJournalEntries(): Promise<JournalEntry[]> {
  const result = await pool.query(
    `SELECT id, date,
            account_id::integer AS account_id,
            debit::double precision AS debit,
            credit::double precision AS credit,
            description
     FROM journal_entries
     ORDER BY date ASC, id ASC`
  );

  return result.rows.map((r: any) => ({
    id: r.id,
    date: r.date,
    // Always return a number for account_id (default 0)
    account_id:
      r.account_id !== null && r.account_id !== undefined ? Number(r.account_id) : 0,
    debit: r.debit !== null && r.debit !== undefined ? Number(r.debit) : 0,
    credit: r.credit !== null && r.credit !== undefined ? Number(r.credit) : 0,
    description: r.description,
  }));
}
