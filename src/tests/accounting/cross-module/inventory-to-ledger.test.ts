import request from "supertest";
import app from "../../../app";
import pool from "../../../shared/database";

describe("Integration: Sales → Accounting", () => {
  beforeAll(async () => {
    await pool.query("DELETE FROM sales_invoices;");
    await pool.query("DELETE FROM journal_entries;");
    await pool.query("DELETE FROM ledger;");
  });

  it("should create an invoice and generate journal + ledger entries", async () => {
    const amount = 1000.0;
    const taxRate = 15.0;
    const vatAmount = (amount * taxRate) / 100; // 150
    const netRevenue = amount - vatAmount; // 850

    const invoiceResponse = await request(app)
      .post("/api/sales/invoices")
      .send({ customer_name: "Delta Traders", amount, tax_rate: taxRate });

    expect(invoiceResponse.status).toBe(201);
    const invoice = invoiceResponse.body;
    expect(invoice.customer_name).toBe("Delta Traders");

    const journalResponse = await request(app).get("/api/accounting/journals");
    expect(journalResponse.status).toBe(200);
    const journals: any[] = journalResponse.body;
    console.log("DEBUG journals:", journals);

    const debitEntry = journals.find((j: any) => Number(j.debit) === amount && j.account_id === 1);
    const creditRevenue = journals.find((j: any) => Number(j.credit) === netRevenue && j.account_id === 4);
    const creditVAT = journals.find((j: any) => Number(j.credit) === vatAmount && j.account_id === 6);

    expect(debitEntry).toBeTruthy();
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
