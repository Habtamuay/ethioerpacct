import request from "supertest";
import app from "../../app";

describe("Accounting Module", () => {
  it("should fetch all banks", async () => {
    const response = await request(app).get("/api/accounting/banks");
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});
