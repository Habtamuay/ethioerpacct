import { Router } from "express";
import { getAllBanks } from "./bank.controller";

const router = Router();

// ✅ GET /api/accounting/banks
router.get("/", getAllBanks);

export default router;
