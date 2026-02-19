import { Request, Response } from "express";

export const getAllInvoices = async (req: Request, res: Response) => {
  try {
    // Placeholder response
    res.json({
      message: "Sales Invoices API - Migrating to Prisma",
      status: "under_construction",
      data: [],
      availableOperations: [
        "GET /api/sales/invoices - List sales invoices",
        "POST /api/sales/invoices - Create sales invoice",
        "GET /api/sales/invoices/:id - Get invoice details"
      ],
      note: "Raw SQL to Prisma migration in progress. Accounting core (COA, Journals) is working."
    });
  } catch (error: any) {
    console.error("Sales error:", error);
    res.status(500).json({ error: "Sales service temporarily unavailable" });
  }
};

export const createInvoice = async (req: Request, res: Response) => {
  res.status(201).json({
    message: "Create invoice endpoint - Coming soon",
    note: "Will integrate with Journal Entries after migration"
  });
};
