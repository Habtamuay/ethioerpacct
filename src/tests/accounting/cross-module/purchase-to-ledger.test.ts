import request from "supertest";
import app from "../../../app";
import pool from "../../../shared/database";

describe("Integration: Purchase → Inventory → Ledger (cross-module)", () => {
  beforeAll(async () => {
    await pool.query("DELETE FROM purchase_bills;");
    await pool.query("DELETE FROM inventory_movements;");
    await pool.query("DELETE FROM inventory_items;");
    await pool.query("DELETE FROM journal_entries;");
    await pool.query("DELETE FROM ledger;");
  });

  it("should create a purchase bill, update inventory, and post to ledger", async () => {
    const itemResult = await pool.query(
      "INSERT INTO inventory_items (name, description, quantity, price) VALUES ($1, $2, $3, $4) RETURNING *",
      ["Printer", "HP LaserJet", 10, 500.0]
    );
    const item = itemResult.rows[0];

    const billResp = await request(app)
      .post("/api/purchase/bills")
      .send({ supplier_name: "Supplier X", item_id: item.id, quantity: 5, amount: 2500.0, tax_rate: 15.0 });
    expect(billResp.status).toBe(201);

    const invResp = await request(app).get("/api/inventory/items");
    expect(invResp.status).toBe(200);
    const inventoryItems: any[] = invResp.body;
    const updatedItem = inventoryItems.find((i: any) => i.id === item.id);
    expect(updatedItem.quantity).toBe(15);

    const journalsResp = await request(app).get("/api/accounting/journals");
    expect(journalsResp.status).toBe(200);
    const journals: any[] = journalsResp.body;

    const debitInventory = journals.find((j: any) => Number(j.debit) === 2500 && j.account_id === 7);
    const creditAP = journals.find((j: any) => Number(j.credit) === 2500 && j.account_id === 2);

    expect(debitInventory).toBeTruthy();
    expect(creditAP).toBeTruthy();

    const ledgerResp = await request(app).get("/api/accounting/ledger");
    expect(ledgerResp.status).toBe(200);
    const ledger: any[] = ledgerResp.body;

    const inventoryLedger = ledger.find((l: any) => l.account_id === 7);
    const apLedger = ledger.find((l: any) => l.account_id === 2);

    expect(Number(inventoryLedger?.balance)).toBeGreaterThanOrEqual(2500);
    expect(Number(apLedger?.balance)).toBeGreaterThanOrEqual(2500);
  });
});
