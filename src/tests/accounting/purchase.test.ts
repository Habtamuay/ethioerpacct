import request from "supertest";
import app from "../../app";
import pool from "../../shared/database";

describe("Accounting - Purchase Module", () => {
  beforeAll(async () => {
    await pool.query("DELETE FROM purchase_bills;");
    await pool.query("DELETE FROM journal_entries;");
    await pool.query("DELETE FROM ledger;");
  });

  it("should create a purchase bill and generate journal + ledger entries", async () => {
    const billResponse = await request(app)
      .post("/api/purchase/bills")
      .send({ supplier_name: "Supplier Z", item_id: 1, quantity: 6, amount: 3600.00, tax_rate: 15.00 });

    expect(billResponse.status).toBe(201);

    const journalResponse = await request(app).get("/api/accounting/journals");
    expect(journalResponse.status).toBe(200);
    const journals: any[] = journalResponse.body;

    const debitInventory = journals.find((j: any) => Number(j.debit) === 3600 && j.account_id === 7);
    const creditAP = journals.find((j: any) => Number(j.credit) === 3600 && j.account_id === 2);

    expect(debitInventory).toBeTruthy();
    expect(creditAP).toBeTruthy();

    const ledgerResponse = await request(app).get("/api/accounting/ledger");
    expect(ledgerResponse.status).toBe(200);
    const ledger: any[] = ledgerResponse.body;

    const inventoryLedger = ledger.find((l: any) => l.account_id === 7);
    const apLedger = ledger.find((l: any) => l.account_id === 2);

    expect(Number(inventoryLedger?.balance)).toBeGreaterThanOrEqual(3600);
    expect(Number(apLedger?.balance)).toBeGreaterThanOrEqual(3600);
  });
});
