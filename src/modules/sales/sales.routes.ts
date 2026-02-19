import { Router } from "express";
import { getAllInvoices, createInvoice } from "./sales.controller";

const router = Router();

// GET /api/sales - Root endpoint
router.get("/", (req, res) => {
  res.json({
    api: "Sales Management",
    version: "1.0.0",
    status: "migrating_to_prisma",
    availableEndpoints: [
      "GET /api/sales - This info page",
      "GET /api/sales/invoices - List sales invoices",
      "POST /api/sales/invoices - Create sales invoice"
    ],
    note: "Focus on Journal Entries for now - sales integration coming soon"
  });
});

// GET /api/sales/invoices
router.get("/invoices", getAllInvoices);

// POST /api/sales/invoices
router.post("/invoices", createInvoice);

export default router;
