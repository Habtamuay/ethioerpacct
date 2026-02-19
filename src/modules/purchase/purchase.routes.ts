import { Router } from "express";
import { getAllBills, createBill } from "./purchase.controller";

const router = Router();

// GET /api/purchase - Root endpoint
router.get("/", (req, res) => {
  res.json({
    api: "Purchase Management",
    version: "1.0.0",
    status: "migrating_to_prisma",
    availableEndpoints: [
      "GET /api/purchase - This info page",
      "GET /api/purchase/bills - List purchase bills",
      "POST /api/purchase/bills - Create purchase bill"
    ],
    note: "Will integrate with Accounts Payable and Journal Entries"
  });
});

// GET /api/purchase/bills
router.get("/bills", getAllBills);

// POST /api/purchase/bills
router.post("/bills", createBill);

export default router;
