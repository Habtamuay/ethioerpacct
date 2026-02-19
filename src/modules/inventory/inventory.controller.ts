import { Request, Response } from "express";

export const getAllInventory = async (req: Request, res: Response) => {
  try {
    // Placeholder response - will be replaced with Prisma later
    res.json({
      message: "Inventory API - Migrating to Prisma",
      status: "under_construction",
      data: [],
      availableOperations: [
        "GET /api/inventory/items - List inventory items",
        "POST /api/inventory/items - Create inventory item",
        "GET /api/inventory/items/:id - Get item details",
        "PUT /api/inventory/items/:id - Update item",
        "DELETE /api/inventory/items/:id - Delete item"
      ],
      note: "Raw SQL to Prisma migration in progress. Will be available soon."
    });
  } catch (error: any) {
    console.error("Inventory error:", error);
    res.status(500).json({ error: "Inventory service temporarily unavailable" });
  }
};

export const createInventoryItem = async (req: Request, res: Response) => {
  res.status(201).json({
    message: "Create endpoint - Coming soon",
    note: "Will be available after Prisma migration"
  });
};
