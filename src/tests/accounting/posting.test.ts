import request from "supertest";
import app from "../../app";

describe("Accounting - Posting Module", () => {
  it("should fetch all posting rules", async () => {
    const response = await request(app).get("/api/accounting/posting/rules");
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    // ✅ Example deeper check
    const salesRule = response.body.find((r: any) => r.name === "Sales Posting");
    expect(salesRule).toBeDefined();
    expect(salesRule.debit_account).toBe("1000");
    expect(salesRule.credit_account).toBe("4000");
  });
});
