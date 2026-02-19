import request from "supertest";
import app from "../../app";
import pool from "../../shared/database";

describe("End-to-End Integration: Sales + Purchase → Ledger", () => {
  beforeAll(async () => {
    // Clean state
    await pool.query("DELETE FROM sales_invoices;");
    await pool.query("DELETE FROM purchase_bills;");
    await pool.query("DELETE FROM inventory_movements;");
    await pool.query("DELETE FROM inventory_items;");
    await pool.query("DELETE FROM journal_entries;");
    await pool.query("DELETE FROM ledger;");
  });

  it("should handle sales and purchase flows end-to-end", async () => {
    // Step 1: Create a sales invoice
    const salesResponse = await request(app)
      .post("/api/sales/invoices")
      .send({ customer_name: "Omega Corp", amount: 2000.0, tax_rate: 15.0 });
    expect(salesResponse.status).toBe(201);
    const salesInvoice = salesResponse.body;
    expect(salesInvoice.customer_name).toBe("Omega Corp");

    // Step 2: Seed inventory item and create purchase bill
    const itemResult = await pool.query(
      "INSERT INTO inventory_items (name, description, quantity, price) VALUES ($1, $2, $3, $4) RETURNING *",
      ["Scanner", "Canon Scanner", 5, 400.0]
    );
    const item = itemResult.rows[0];

    const purchaseResponse = await request(app)
      .post("/api/purchase/bills")
      .send({ supplier_name: "Supplier Y", item_id: item.id, quantity: 3, amount: 1200.0, tax_rate: 15.0 });
    expect(purchaseResponse.status).toBe(201);
    const purchaseBill = purchaseResponse.body;
    expect(purchaseBill.supplier_name).toBe("Supplier Y");

    // Step 3: Verify journals contain both sales + purchase postings
    const journalResponse = await request(app).get("/api/accounting/journals");
    expect(journalResponse.status).toBe(200);
    const journals: any[] = journalResponse.body;

    const salesDebitCash = journals.find((j: any) => j.account_id === 1 && Number(j.debit) >= 2000);
    const salesCreditRevenue = journals.find((j: any) => j.account_id === 4 && Number(j.credit) >= 1700);
    const purchaseDebitInventory = journals.find((j: any) => j.account_id === 7 && Number(j.debit) >= 1200);
    const purchaseCreditAP = journals.find((j: any) => j.account_id === 2 && Number(j.credit) >= 1200);

    expect(salesDebitCash).toBeTruthy();
    expect(salesCreditRevenue).toBeTruthy();
    expect(purchaseDebitInventory).toBeTruthy();
    expect(purchaseCreditAP).toBeTruthy();

    // Step 4: Verify ledger balances reflect both flows
    const ledgerResponse = await request(app).get("/api/accounting/ledger");
    expect(ledgerResponse.status).toBe(200);
    const ledger: any[] = ledgerResponse.body;

    const cashLedger = ledger.find((l: any) => l.account_id === 1);
    const revenueLedger = ledger.find((l: any) => l.account_id === 4);
    const inventoryLedger = ledger.find((l: any) => l.account_id === 7);
    const apLedger = ledger.find((l: any) => l.account_id === 2);

    expect(Number(cashLedger?.balance)).toBeGreaterThanOrEqual(2000);
    expect(Number(revenueLedger?.balance)).toBeGreaterThanOrEqual(1700);
    expect(Number(inventoryLedger?.balance)).toBeGreaterThanOrEqual(1200);
    expect(Number(apLedger?.balance)).toBeGreaterThanOrEqual(1200);
  });
});
