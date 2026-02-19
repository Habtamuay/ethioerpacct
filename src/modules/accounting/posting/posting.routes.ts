import { Router } from "express";
import { postingController } from "./posting.controller";

const router = Router();

// ==================== Posting Rules Routes ====================
// GET /api/accounting/posting/rules - Get all posting rules
router.get("/rules", postingController.getAllPostingRules);

// GET /api/accounting/posting/rules/:id - Get a specific posting rule by ID
router.get("/rules/:id", postingController.getPostingRuleById);

// POST /api/accounting/posting/rules - Create a new posting rule
router.post("/rules", postingController.createPostingRule);

// PUT /api/accounting/posting/rules/:id - Update a posting rule
router.put("/rules/:id", postingController.updatePostingRule);

// DELETE /api/accounting/posting/rules/:id - Delete a posting rule
router.delete("/rules/:id", postingController.deletePostingRule);

// ==================== Journal Posting Routes ====================
// POST /api/accounting/posting - Post a journal entry (body contains journalEntryId)
router.post("/", postingController.postJournal);

// POST /api/accounting/posting/legacy - Legacy PostgreSQL version
router.post("/legacy", postingController.postJournalLegacy);

// POST /api/accounting/journals/:id/post - Post a journal entry by ID in URL
router.post("/journals/:id/post", postingController.postJournalById);

// POST /api/accounting/posting/reverse/:id - Reverse a posted journal
router.post("/reverse/:id", postingController.reverseJournal);

// POST /api/accounting/posting/apply-rules - Apply posting rules to a transaction
router.post("/apply-rules", postingController.applyPostingRules);

export default router;