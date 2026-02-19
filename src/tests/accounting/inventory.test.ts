import request from "supertest";
import app from "../../app";

describe("Inventory Module", () => {
  it("should fetch all inventory items", async () => {
    const response = await request(app).get("/api/inventory/items"); // ✅ corrected route
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});
