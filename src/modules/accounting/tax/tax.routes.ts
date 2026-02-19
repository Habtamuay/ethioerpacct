import { Router } from "express";
import { getAllTaxes } from "./tax.controller";

const router = Router();

// GET /api/accounting/taxes
router.get("/", getAllTaxes);

export default router;
