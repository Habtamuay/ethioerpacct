import { Request, Response } from "express";
import { postingService } from "./posting.service";
import { PostingRule } from "./posting.types";

export const postingController = {
  // GET /api/accounting/posting/rules - Get all posting rules
  async getAllPostingRules(req: Request, res: Response) {
    try {
      const rules = await postingService.getPostingRules();
      res.json(rules);
    } catch (err: any) {
      console.error("Error fetching posting rules:", err);
      res.status(500).json({ error: "Failed to fetch posting rules" });
    }
  },

  // GET /api/accounting/posting/rules/:id - Get a specific posting rule by ID
  async getPostingRuleById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      if (!id || Array.isArray(id)) {
        return res.status(400).json({ error: "Invalid rule ID format" });
      }

      const ruleId = parseInt(id);
      
      if (isNaN(ruleId)) {
        return res.status(400).json({ error: "Invalid rule ID" });
      }

      const rule = await postingService.getPostingRuleById(ruleId);
      
      if (!rule) {
        return res.status(404).json({ error: "Posting rule not found" });
      }

      res.json(rule);
    } catch (err: any) {
      console.error("Error fetching posting rule:", err);
      res.status(500).json({ error: "Failed to fetch posting rule" });
    }
  },

  // POST /api/accounting/posting/rules - Create a new posting rule
  async createPostingRule(req: Request, res: Response) {
    try {
      const { name, description, condition, action, priority, is_active } = req.body;

      // Validate required fields
      if (!name || !condition || !action) {
        return res.status(400).json({ 
          error: "Missing required fields: name, condition, and action are required" 
        });
      }

      // Validate field types
      if (typeof name !== 'string') {
        return res.status(400).json({ error: "name must be a string" });
      }
      if (typeof condition !== 'string') {
        return res.status(400).json({ error: "condition must be a string" });
      }
      if (typeof action !== 'string') {
        return res.status(400).json({ error: "action must be a string" });
      }

      const newRule = await postingService.createPostingRule({
        name,
        description: description || null,
        condition,
        action,
        priority: priority !== undefined ? Number(priority) : 0,
        is_active: is_active !== undefined ? Boolean(is_active) : true
      });

      res.status(201).json(newRule);
    } catch (err: any) {
      console.error("Error creating posting rule:", err);
      res.status(500).json({ error: "Failed to create posting rule" });
    }
  },

  // PUT /api/accounting/posting/rules/:id - Update a posting rule
  async updatePostingRule(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      if (!id || Array.isArray(id)) {
        return res.status(400).json({ error: "Invalid rule ID format" });
      }

      const ruleId = parseInt(id);
      
      if (isNaN(ruleId)) {
        return res.status(400).json({ error: "Invalid rule ID" });
      }

      const { name, description, condition, action, priority, is_active } = req.body;

      // Build update object with only provided fields
      const updateData: Partial<PostingRule> = {};
      
      if (name !== undefined) {
        if (typeof name !== 'string') {
          return res.status(400).json({ error: "name must be a string" });
        }
        updateData.name = name;
      }
      
      if (description !== undefined) {
        if (description !== null && typeof description !== 'string') {
          return res.status(400).json({ error: "description must be a string or null" });
        }
        updateData.description = description;
      }
      
      if (condition !== undefined) {
        if (typeof condition !== 'string') {
          return res.status(400).json({ error: "condition must be a string" });
        }
        updateData.condition = condition;
      }
      
      if (action !== undefined) {
        if (typeof action !== 'string') {
          return res.status(400).json({ error: "action must be a string" });
        }
        updateData.action = action;
      }
      
      if (priority !== undefined) {
        updateData.priority = Number(priority);
      }
      
      if (is_active !== undefined) {
        updateData.is_active = Boolean(is_active);
      }

      const updatedRule = await postingService.updatePostingRule(ruleId, updateData);

      if (!updatedRule) {
        return res.status(404).json({ error: "Posting rule not found" });
      }

      res.json(updatedRule);
    } catch (err: any) {
      console.error("Error updating posting rule:", err);
      res.status(500).json({ error: "Failed to update posting rule" });
    }
  },

  // DELETE /api/accounting/posting/rules/:id - Delete a posting rule
  async deletePostingRule(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      if (!id || Array.isArray(id)) {
        return res.status(400).json({ error: "Invalid rule ID format" });
      }

      const ruleId = parseInt(id);
      
      if (isNaN(ruleId)) {
        return res.status(400).json({ error: "Invalid rule ID" });
      }

      const deleted = await postingService.deletePostingRule(ruleId);

      if (!deleted) {
        return res.status(404).json({ error: "Posting rule not found" });
      }

      res.status(204).send();
    } catch (err: any) {
      console.error("Error deleting posting rule:", err);
      res.status(500).json({ error: "Failed to delete posting rule" });
    }
  },

  // POST /api/accounting/posting - Post a journal entry
  async postJournal(req: Request, res: Response) {
    try {
      const { journalEntryId } = req.body;
      
      if (!journalEntryId) {
        return res.status(400).json({ error: 'journalEntryId is required' });
      }

      if (typeof journalEntryId !== 'string') {
        return res.status(400).json({ error: 'journalEntryId must be a string' });
      }

      const result = await postingService.postJournal(journalEntryId);
      res.json(result);
    } catch (error: any) {
      console.error('Error in posting controller:', error);
      res.status(500).json({ error: error.message || 'Failed to post journal' });
    }
  },

  // POST /api/accounting/journals/:id/post - Post a journal entry by ID
  async postJournalById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      if (!id || Array.isArray(id)) {
        return res.status(400).json({ error: 'Invalid journal ID format' });
      }

      const result = await postingService.postJournal(id);
      res.json(result);
    } catch (error: any) {
      console.error('Error in posting controller:', error);
      res.status(500).json({ error: error.message || 'Failed to post journal' });
    }
  },

  // POST /api/accounting/posting/legacy - Legacy PostgreSQL version
  async postJournalLegacy(req: Request, res: Response) {
    try {
      const { journalEntryId } = req.body;
      
      if (!journalEntryId) {
        return res.status(400).json({ error: 'journalEntryId is required' });
      }

      if (typeof journalEntryId !== 'string') {
        return res.status(400).json({ error: 'journalEntryId must be a string' });
      }

      await postingService.postJournalLegacy(journalEntryId);
      res.json({ 
        success: true, 
        message: 'Journal posted successfully (legacy method)',
        journalEntryId 
      });
    } catch (error: any) {
      console.error('Error in legacy posting:', error);
      res.status(500).json({ error: error.message || 'Failed to post journal' });
    }
  },

  // POST /api/accounting/posting/reverse/:id - Reverse a posted journal
  async reverseJournal(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      if (!id || Array.isArray(id)) {
        return res.status(400).json({ error: 'Invalid journal ID format' });
      }

      const result = await postingService.reverseJournal(id);
      res.json(result);
    } catch (error: any) {
      console.error('Error reversing journal:', error);
      res.status(500).json({ error: error.message || 'Failed to reverse journal' });
    }
  },

  // POST /api/accounting/posting/apply-rules - Apply posting rules to a transaction
  async applyPostingRules(req: Request, res: Response) {
    try {
      const { transaction } = req.body;
      
      if (!transaction) {
        return res.status(400).json({ error: 'Transaction data is required' });
      }

      const result = await postingService.applyPostingRules(transaction);
      res.json(result);
    } catch (error: any) {
      console.error('Error applying posting rules:', error);
      res.status(500).json({ error: error.message || 'Failed to apply posting rules' });
    }
  }
};

// Export individual functions
export const getAllPostingRules = postingController.getAllPostingRules.bind(postingController);
export const getPostingRuleById = postingController.getPostingRuleById.bind(postingController);
export const createPostingRule = postingController.createPostingRule.bind(postingController);
export const updatePostingRule = postingController.updatePostingRule.bind(postingController);
export const deletePostingRule = postingController.deletePostingRule.bind(postingController);
export const postJournal = postingController.postJournal.bind(postingController);
export const postJournalById = postingController.postJournalById.bind(postingController);
export const postJournalLegacy = postingController.postJournalLegacy.bind(postingController);
export const reverseJournal = postingController.reverseJournal.bind(postingController);
export const applyPostingRules = postingController.applyPostingRules.bind(postingController);