import { Router } from "express";
import {
  getAllJournalEntries,
  getJournalEntryById,
  createJournalEntry,
  updateJournalEntry,
  deleteJournalEntry
} from "./journal.controller";

const router = Router();

// GET /api/accounting/journals - Get all journal entries
router.get("/", getAllJournalEntries);

// GET /api/accounting/journals/:id - Get journal entry by ID
router.get("/:id", getJournalEntryById);

// POST /api/accounting/journals - Create new journal entry
router.post("/", createJournalEntry);

// PUT /api/accounting/journals/:id - Update journal entry
router.put("/:id", updateJournalEntry);

// DELETE /api/accounting/journals/:id - Delete journal entry
router.delete("/:id", deleteJournalEntry);

// Optional alias for backward compatibility
router.get("/journals", getAllJournalEntries);

export default router;
