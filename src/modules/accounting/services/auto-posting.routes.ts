import { Router } from "express";
import { autoPostTransaction } from "./auto-posting.service";

const router = Router();

// Example endpoint: POST /api/accounting/services/auto-posting/:id
router.post("/auto-posting/:id", async (req, res) => {
  try {
    const transactionId = parseInt(req.params.id, 10);
    const result = await autoPostTransaction(transactionId);
    res.json(result);
  } catch (err: any) {
    console.error("Error auto-posting transaction:", err);
    res.status(500).json({ error: "Failed to auto-post transaction" });
  }
});

export default router;
