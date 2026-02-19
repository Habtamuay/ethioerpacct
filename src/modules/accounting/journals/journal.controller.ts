import { Request, Response } from "express";
import * as journalService from "./journal.service";

export const getAllJournalEntries = async (req: Request, res: Response) => {
  try {
    const entries = await journalService.getAllJournalEntries();
    res.status(200).json(entries);
  } catch (err: any) {
    console.error("Error fetching journal entries:", err);
    res.status(500).json({ error: "Failed to fetch journal entries" });
  }
};

export const getJournalEntryById = async (req: Request, res: Response) => {
  try {
    const entry = await journalService.getJournalEntryById(String(req.params.id));
    if (!entry) {
      return res.status(404).json({ error: "Journal entry not found" });
    }
    res.status(200).json(entry);
  } catch (err: any) {
    console.error("Error fetching journal entry:", err);
    res.status(500).json({ error: "Failed to fetch journal entry" });
  }
};

export const createJournalEntry = async (req: Request, res: Response) => {
  try {
    const { entryNumber, date, description, userId, lines } = req.body;
    
    const entry = await journalService.createJournalEntry({
      entryNumber,
      date: new Date(date),
      description,
      userId,
      lines,
    });
    
    res.status(201).json(entry);
  } catch (err: any) {
    console.error("Error creating journal entry:", err);
    res.status(400).json({ error: err.message || "Failed to create journal entry" });
  }
};

export const updateJournalEntry = async (req: Request, res: Response) => {
  try {
    const entry = await journalService.updateJournalEntry(String(req.params.id), req.body);
    res.status(200).json(entry);
  } catch (err: any) {
    console.error("Error updating journal entry:", err);
    res.status(400).json({ error: "Failed to update journal entry" });
  }
};

export const deleteJournalEntry = async (req: Request, res: Response) => {
  try {
    await journalService.deleteJournalEntry(String(req.params.id));
    res.status(204).send();
  } catch (err: any) {
    console.error("Error deleting journal entry:", err);
    res.status(400).json({ error: "Failed to delete journal entry" });
  }
};

