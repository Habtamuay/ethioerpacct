import { Router } from "express";

// Import accounting routes
import bankRoutes from "../modules/accounting/bank/bank.routes";
import coaRoutes from "../modules/accounting/coa/coa.routes";
import journalRoutes from "../modules/accounting/journals/journal.routes";
import ledgerRoutes from "../modules/accounting/ledger/ledger.routes";
import postingRoutes from "../modules/accounting/posting/posting.routes";
import taxRoutes from "../modules/accounting/tax/tax.routes";
import autoPostingRoutes from "../modules/accounting/services/auto-posting.routes";

// Import other module routes
import inventoryRoutes from "../modules/inventory/inventory.routes";
import salesRoutes from "../modules/sales/sales.routes";
import purchaseRoutes from "../modules/purchase/purchase.routes";
import usersRoutes from "../modules/users/users.routes";

const router = Router();

// Accounting routes
router.use("/accounting/banks", bankRoutes);
router.use("/accounting/coa", coaRoutes);
router.use("/accounting/journals", journalRoutes);
router.use("/accounting/ledger", ledgerRoutes);
router.use("/accounting/posting", postingRoutes);
router.use("/accounting/taxes", taxRoutes);
router.use("/accounting/services", autoPostingRoutes);

// Other modules
router.use("/inventory", inventoryRoutes);
router.use("/sales", salesRoutes);
router.use("/purchase", purchaseRoutes);
router.use("/users", usersRoutes);

export default router;
