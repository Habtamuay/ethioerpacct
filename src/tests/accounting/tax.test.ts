import request from "supertest";
import app from "../../app";
import pool from "../../shared/database";

describe("Accounting - Tax Module", () => {
  beforeAll(async () => {
    await pool.query("DELETE FROM taxes;");
    await pool.query(`
      INSERT INTO taxes (name, rate)
      VALUES
        ('VAT', 15.00),
        ('Income Tax', 30.00);
    `);
  });

  it("should fetch all taxes", async () => {
    const response = await request(app).get("/api/accounting/taxes");
    expect(response.status).toBe(200);

    const taxes: any[] = response.body;
    expect(Array.isArray(taxes)).toBe(true);

    const vatEntry = taxes.find((t: any) => t.name === "VAT");
    const incomeTaxEntry = taxes.find((t: any) => t.name === "Income Tax");

    expect(vatEntry).toBeDefined();
    expect(incomeTaxEntry).toBeDefined();

    expect(Number(vatEntry?.rate)).toBe(15.0);
    expect(Number(incomeTaxEntry?.rate)).toBe(30.0);
  });
});
