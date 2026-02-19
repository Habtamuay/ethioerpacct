import request from "supertest";
import app from "../../app";

describe("Accounting - Journals Module", () => {
  it("should fetch all journal entries", async () => {
    const response = await request(app).get("/api/accounting/journals");
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});
