import request from "supertest";
import app from "../../app";
import pool from "../../shared/database";

describe("Integration: Sales → Accounting", () => {
  beforeAll(async () => {
    await pool.query("DELETE FROM sales_invoices;");
    await pool.query("DELETE FROM journal_entries;");
    await pool.query("DELETE FROM ledger;");
  });

  it("should create an invoice and generate journal + ledger entries", async () => {
    const invoiceResponse = await request(app)
      .post("/api/sales/invoices")
      .send({ customer_name: "Delta Traders", amount: 1000.0, tax_rate: 15.0 });

    expect(invoiceResponse.status).toBe(201);
    const invoice = invoiceResponse.body;
    expect(invoice.customer_name).toBe("Delta Traders");

    const journalResponse = await request(app).get("/api/accounting/journals");
    expect(journalResponse.status).toBe(200);
    const journals: any[] = journalResponse.body;

    // compute expected VAT and revenue from the posted invoice
    const amount = 1000;
    const taxRate = 15;
    const expectedVat = Math.round((amount * (taxRate / 100)) * 100) / 100;
    const expectedRevenue = Math.round((amount - expectedVat) * 100) / 100;

    // journal assertions
    const debitEntry = journals.find((j: any) => Number(j.debit) === amount && j.account_id === 1);
    const creditEntry = journals.find((j: any) => Number(j.credit) === expectedRevenue && j.account_id === 4);
    const vatEntry = journals.find((j: any) => Number(j.credit) === expectedVat && j.account_id === 6);

    expect(debitEntry).toBeTruthy();
    expect(creditEntry).toBeTruthy();
    expect(vatEntry).toBeTruthy();

    // ledger assertions
    const ledgerResponse = await request(app).get("/api/accounting/ledger");
    expect(ledgerResponse.status).toBe(200);
    const ledger: any[] = ledgerResponse.body;

    const cashLedger = ledger.find((l: any) => l.account_id === 1);
    const revenueLedger = ledger.find((l: any) => l.account_id === 4);

    expect(Number(cashLedger?.balance)).toBeGreaterThanOrEqual(amount);
    expect(Number(revenueLedger?.balance)).toBeGreaterThanOrEqual(expectedRevenue);


  });
});
