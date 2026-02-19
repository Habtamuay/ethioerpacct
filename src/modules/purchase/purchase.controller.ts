import { Request, Response } from "express";

export const getAllBills = async (req: Request, res: Response) => {
  try {
    // Placeholder response
    res.json({
      message: "Purchase Bills API - Migrating to Prisma",
      status: "under_construction",
      data: [],
      availableOperations: [
        "GET /api/purchase/bills - List purchase bills",
        "POST /api/purchase/bills - Create purchase bill",
        "GET /api/purchase/bills/:id - Get bill details"
      ],
      note: "Raw SQL to Prisma migration in progress. Focus on Accounting core first."
    });
  } catch (error: any) {
    console.error("Purchase error:", error);
    res.status(500).json({ error: "Purchase service temporarily unavailable" });
  }
};

export const createBill = async (req: Request, res: Response) => {
  res.status(201).json({
    message: "Create bill endpoint - Coming soon",
    note: "Will integrate with Accounts Payable after migration"
  });
};
