import pool from "../../shared/database";
import { postJournalEntriesToLedger } from "../accounting/ledger/ledger.service";

/**
 * Auto‑post a purchase bill into journals and ledger
 */
export const autoPostBill = async (bill: any) => {
  try {
    const { id, item_id, quantity, amount } = bill;
    const amt = Number(amount);

    // Posting rule: Debit Inventory, Credit Accounts Payable
    const inventoryId = 7; // Inventory (Asset)
    const apId = 2;        // Accounts Payable (Liability)

    // Insert journal entries
    await pool.query(
      "INSERT INTO journal_entries (account_id, debit, credit, description) VALUES ($1,$2,$3,$4)",
      [inventoryId, amt, 0, `Purchase Bill #${id} inventory`]
    );
    await pool.query(
      "INSERT INTO journal_entries (account_id, debit, credit, description) VALUES ($1,$2,$3,$4)",
      [apId, 0, amt, `Purchase Bill #${id} payable`]
    );

    // Update ledger balances using correct account-type logic
    await postJournalEntriesToLedger([
      { account_id: inventoryId, debit: amt, credit: 0 },
      { account_id: apId, debit: 0, credit: amt },
    ]);

    // Update inventory stock
    await pool.query(
      "UPDATE inventory_items SET quantity = quantity + $1 WHERE id = $2",
      [quantity, item_id]
    );

    return { success: true, message: "Bill auto‑posted successfully" };
  } catch (err: any) {
    console.error("Error auto‑posting bill:", err);
    throw err;
  }
};
