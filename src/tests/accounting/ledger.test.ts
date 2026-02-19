import request from "supertest";
import app from "../../app";

describe("Accounting - Ledger Module", () => {
  it("should fetch all ledger entries", async () => {
    const response = await request(app).get("/api/accounting/ledger");
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});
