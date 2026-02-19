import pool from "../../shared/database";
import { postJournalEntriesToLedger } from "../accounting/ledger/ledger.service";

/**
 * Auto‑post a sales invoice into journals and ledger
 */
export const autoPostInvoice = async (invoiceId: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Fetch invoice details
    const invoiceResult = await client.query(
      "SELECT * FROM sales_invoices WHERE id = $1",
      [invoiceId]
    );
    if (invoiceResult.rows.length === 0) {
      throw new Error("Invoice not found");
    }
    const invoice = invoiceResult.rows[0];
    const amount = Number(invoice.amount);
    const taxRate = Number(invoice.tax_rate) || 0;

    // Calculate VAT and net revenue (VAT = amount * rate/100)
    const vatAmountRaw = (amount * taxRate) / 100;
    const vatAmount = Number(vatAmountRaw.toFixed(2));
    const netRevenue = Number((amount - vatAmount).toFixed(2));

    // Account IDs (must match seeded COA ids)
    const cashId = 1;    // Cash (Asset)
    const revenueId = 4; // Sales Revenue (Revenue)
    const vatId = 6;     // VAT Payable (Liability)

    // Defensive checks
    if (isNaN(amount) || amount <= 0) {
      throw new Error(`Invalid invoice amount: ${invoice.amount}`);
    }

    // Insert journal entries (use the same client/transaction)
    await client.query(
      `INSERT INTO journal_entries (account_id, debit, credit, description)
       VALUES ($1, $2, $3, $4)`,
      [cashId, amount, 0, `Invoice #${invoiceId} posted`]
    );

    await client.query(
      `INSERT INTO journal_entries (account_id, debit, credit, description)
       VALUES ($1, $2, $3, $4)`,
      [revenueId, 0, netRevenue, `Invoice #${invoiceId} revenue`]
    );

    // Only insert VAT row if vatAmount > 0 to avoid zero-value rows
    if (vatAmount > 0) {
      await client.query(
        `INSERT INTO journal_entries (account_id, debit, credit, description)
         VALUES ($1, $2, $3, $4)`,
        [vatId, 0, vatAmount, `Invoice #${invoiceId} VAT`]
      );
    }

    // Commit journal inserts before ledger posting
    await client.query("COMMIT");

    // Update ledger balances using correct account-type logic
    // Use the public pool (postJournalEntriesToLedger will open its own connection)
    await postJournalEntriesToLedger([
      { account_id: cashId, debit: amount, credit: 0 },
      { account_id: revenueId, debit: 0, credit: netRevenue },
      // include VAT only if > 0
      ...(vatAmount > 0 ? [{ account_id: vatId, debit: 0, credit: vatAmount }] : []),
    ]);

    return { success: true, message: "Invoice auto‑posted successfully" };
  } catch (err: any) {
    try {
      await client.query("ROLLBACK");
    } catch (rbErr) {
      console.error("Rollback error:", rbErr);
    }
    console.error("Error auto‑posting invoice:", err);
    throw err;
  } finally {
    client.release();
  }
};
