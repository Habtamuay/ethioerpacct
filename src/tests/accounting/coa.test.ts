import request from "supertest";
import app from "../../app";

describe("Accounting - COA Module", () => {
  it("should fetch all accounts", async () => {
    const response = await request(app).get("/api/accounting/coa");
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});
