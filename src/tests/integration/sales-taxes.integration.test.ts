import request from "supertest";
import app from "../../app";
import pool from "../../shared/database";

type Tax = { id: number; name: string; rate: string };
type Journal = { id: number; account_id: number; debit: string; credit: string; description: string };
type Ledger = { id: number; account_id: number; debit: string; credit: string; balance: string };

describe("Integration: Sales Taxes Posting", () => {
  let taxes: Tax[] = [];
  let journals: Journal[] = [];
  let ledger: Ledger[] = [];

  beforeAll(async () => {
    await pool.query("DELETE FROM sales_invoices;");
    await pool.query("DELETE FROM journal_entries;");
    await pool.query("DELETE FROM ledger;");

    // Seed VAT tax
    await pool.query("INSERT INTO taxes (id, name, rate) VALUES (6, 'VAT', 15.0) ON CONFLICT DO NOTHING");

    // Post invoice
    await request(app)
      .post("/api/sales/invoices")
      .send({ customer_name: "Omega Ltd", amount: 2000.0, tax_rate: 15.0 });

    const taxResult = await pool.query("SELECT * FROM taxes");
    taxes = taxResult.rows as Tax[];

    const journalResult = await pool.query("SELECT * FROM journal_entries");
    journals = journalResult.rows as Journal[];

    const ledgerResult = await pool.query("SELECT * FROM ledger");
    ledger = ledgerResult.rows as Ledger[];
  });

  it("should have VAT tax entry seeded", () => {
    const vatEntry = taxes.find((t) => t.name === "VAT");
    expect(vatEntry).toBeDefined();
    expect(Number(vatEntry?.rate)).toBe(15.0);
  });

  it("should post invoice with correct journal entries", () => {
    const vatAmount = 2000 * 0.15; // 300
    const netRevenue = 2000 - vatAmount; // 1700

    console.log("DEBUG journals:", journals);

    const debitCash = journals.find((j) => Number(j.debit) === 2000 && j.account_id === 1);
    const creditRevenue = journals.find((j) => Number(j.credit) === netRevenue && j.account_id === 4);
    const creditVAT = journals.find((j) => Number(j.credit) === vatAmount && j.account_id === 6);

    expect(debitCash).toBeDefined();
    expect(creditRevenue).toBeDefined();
    expect(creditVAT).toBeDefined();
  });

  it("should update ledger balances correctly", () => {
    console.log("DEBUG ledger:", ledger);

    const cashLedger = ledger.find((l) => l.account_id === 1);
    const revenueLedger = ledger.find((l) => l.account_id === 4);
    const vatLedger = ledger.find((l) => l.account_id === 6);

    expect(cashLedger).toBeDefined();
    expect(revenueLedger).toBeDefined();
    expect(vatLedger).toBeDefined();

    expect(Number(cashLedger?.balance)).toBeGreaterThan(0);
    expect(Number(revenueLedger?.balance)).toBeGreaterThan(0);
    expect(Number(vatLedger?.balance)).toBeGreaterThanOrEqual(0);
  });
});
