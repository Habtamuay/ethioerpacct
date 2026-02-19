import request from "supertest";
import app from "../../app";
import pool from "../../shared/database";

describe("Accounting - Sales Module", () => {
  beforeAll(async () => {
    await pool.query("DELETE FROM sales_invoices;");
    await pool.query("DELETE FROM journal_entries;");
    await pool.query("DELETE FROM ledger;");
  });

  it("should fetch all invoices", async () => {
    const response = await request(app).get("/api/sales/invoices");
    expect(response.status).toBe(200);
    const invoices: any[] = response.body;
    expect(Array.isArray(invoices)).toBe(true);
  });

  it("should create a new invoice and generate journal + ledger entries", async () => {
    const amount = 3000.0;
    const taxRate = 15.0;
    const vatAmount = (amount * taxRate) / 100; // 450
    const netRevenue = amount - vatAmount; // 2550

    const response = await request(app)
      .post("/api/sales/invoices")
      .send({ customer_name: "Gamma Corp", amount, tax_rate: taxRate });

    expect(response.status).toBe(201);

    const journalResponse = await request(app).get("/api/accounting/journals");
    expect(journalResponse.status).toBe(200);
    const journals: any[] = journalResponse.body;
    console.log("DEBUG journals:", journals);

    const debitCash = journals.find((j: any) => Number(j.debit) === amount && j.account_id === 1);
    const creditRevenue = journals.find((j: any) => Number(j.credit) === netRevenue && j.account_id === 4);
    const creditVAT = journals.find((j: any) => Number(j.credit) === vatAmount && j.account_id === 6);

    expect(debitCash).toBeTruthy();
    expect(creditRevenue).toBeTruthy();
    expect(creditVAT).toBeTruthy();

    const ledgerResponse = await request(app).get("/api/accounting/ledger");
    expect(ledgerResponse.status).toBe(200);
    const ledger: any[] = ledgerResponse.body;
    console.log("DEBUG ledger:", ledger);

    const cashLedger = ledger.find((l: any) => l.account_id === 1);
    const revenueLedger = ledger.find((l: any) => l.account_id === 4);
    const vatLedger = ledger.find((l: any) => l.account_id === 6);

    expect(Number(cashLedger?.balance)).toBeGreaterThanOrEqual(amount);
    expect(Number(revenueLedger?.balance)).toBeGreaterThanOrEqual(netRevenue);
    expect(Number(vatLedger?.balance)).toBeGreaterThanOrEqual(vatAmount);
  });
});
