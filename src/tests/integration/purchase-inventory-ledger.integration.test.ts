import request from "supertest";
import app from "../../app";
import pool from "../../shared/database";

describe("Integration: Purchase → Inventory → Ledger", () => {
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
      ["Printer", "HP LaserJet", 10, 500.00]
    );
    const item = itemResult.rows[0];

    const billResponse = await request(app)
      .post("/api/purchase/bills")
      .send({ supplier_name: "Supplier X", item_id: item.id, quantity: 5, amount: 2500.00, tax_rate: 15.00 });

    expect(billResponse.status).toBe(201);

    const inventoryResponse = await request(app).get("/api/inventory/items");
    expect(inventoryResponse.status).toBe(200);
    const inventoryItems: any[] = inventoryResponse.body;
    const updatedItem = inventoryItems.find((i: any) => i.id === item.id);
    expect(updatedItem.quantity).toBe(15);

    const journalResponse = await request(app).get("/api/accounting/journals");
    expect(journalResponse.status).toBe(200);
    const journals: any[] = journalResponse.body;

    const debitInventory = journals.find((j: any) => Number(j.debit) === 2500 && j.account_id === 7);
    const creditAP = journals.find((j: any) => Number(j.credit) === 2500 && j.account_id === 2);

    expect(debitInventory).toBeTruthy();
    expect(creditAP).toBeTruthy();

    const ledgerResponse = await request(app).get("/api/accounting/ledger");
    expect(ledgerResponse.status).toBe(200);
    const ledger: any[] = ledgerResponse.body;

    const inventoryLedger = ledger.find((l: any) => l.account_id === 7);
    const apLedger = ledger.find((l: any) => l.account_id === 2);

    expect(Number(inventoryLedger?.balance)).toBeGreaterThanOrEqual(2500);
    expect(Number(apLedger?.balance)).toBeGreaterThanOrEqual(2500);
  });
});

