import { Router } from "express";
import { getAllInventory, createInventoryItem } from "./inventory.controller";

const router = Router();

// GET /api/inventory - Root endpoint with API info
router.get("/", (req, res) => {
  res.json({
    api: "Inventory Management",
    version: "1.0.0",
    status: "migrating_to_prisma",
    availableEndpoints: [
      "GET /api/inventory - This info page",
      "GET /api/inventory/items - List inventory items",
      "POST /api/inventory/items - Create inventory item"
    ],
    note: "Accounting core (Users, COA, Journals) is fully functional"
  });
});

// GET /api/inventory/items
router.get("/items", getAllInventory);

// POST /api/inventory/items
router.post("/items", createInventoryItem);

export default router;
