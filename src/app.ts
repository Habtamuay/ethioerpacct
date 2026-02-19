import express from "express";
import dotenv from "dotenv";

import bankRoutes from "./modules/accounting/bank/bank.routes";
import coaRoutes from "./modules/accounting/coa/coa.routes";
import journalRoutes from "./modules/accounting/journals/journal.routes";
import ledgerRoutes from "./modules/accounting/ledger/ledger.routes";
import postingRoutes from "./modules/accounting/posting/posting.routes";
import taxRoutes from "./modules/accounting/tax/tax.routes";
import autoPostingRoutes from "./modules/accounting/services/auto-posting.routes";

import inventoryRoutes from "./modules/inventory/inventory.routes";
import salesRoutes from "./modules/sales/sales.routes";
import purchaseRoutes from "./modules/purchase/purchase.routes";

dotenv.config();

const app = express();
app.use(express.json());

// Accounting
app.use("/api/accounting/banks", bankRoutes);
app.use("/api/accounting/coa", coaRoutes);
app.use("/api/accounting/journals", journalRoutes);
app.use("/api/accounting/ledger", ledgerRoutes);
app.use("/api/accounting/posting", postingRoutes);
app.use("/api/accounting/taxes", taxRoutes);
app.use("/api/accounting/services", autoPostingRoutes);

// Inventory
app.use("/api/inventory", inventoryRoutes); // router defines /items

// Sales & Purchase
app.use("/api/sales", salesRoutes);         // router defines /invoices
app.use("/api/purchase", purchaseRoutes);   // router defines /bills

export default app;





