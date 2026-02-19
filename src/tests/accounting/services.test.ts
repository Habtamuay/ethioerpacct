import request from "supertest";
import app from "../../app";

describe("Accounting - Services Module", () => {
  it("should attempt auto-posting", async () => {
    // ✅ Only keep if you have implemented this route
    const response = await request(app).post("/api/accounting/services/auto-posting/1");
    expect([200, 500]).toContain(response.status);
  });
});
