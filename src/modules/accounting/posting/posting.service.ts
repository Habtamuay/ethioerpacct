import pool from "../../../shared/database";
import { PoolClient } from "pg";
import { PostingRule } from "./posting.types";
import { ledgerService } from '../ledger/ledger.service';

export const postingService = {
  /**
   * Get all posting rules from the database
   */
  async getPostingRules(): Promise<PostingRule[]> {
    try {
      console.log('Fetching posting rules...');
      
      const result = await pool.query(
        "SELECT id, name, description, condition, action, priority, is_active FROM posting_rules ORDER BY id ASC"
      );
      
      console.log(`Found ${result.rows.length} posting rules`);
      return result.rows;
    } catch (error) {
      console.error('Error in getPostingRules:', error);
      return [];
    }
  },

  /**
   * Get a specific posting rule by ID
   */
  async getPostingRuleById(id: number): Promise<PostingRule | null> {
    try {
      const result = await pool.query(
        "SELECT id, name, description, condition, action, priority, is_active FROM posting_rules WHERE id = $1",
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error fetching posting rule:', error);
      throw error;
    }
  },

  /**
   * Create a new posting rule
   */
  async createPostingRule(rule: Omit<PostingRule, 'id'>): Promise<PostingRule> {
    try {
      console.log('Creating posting rule:', rule);
      
      const { name, description, condition, action, priority, is_active } = rule;
      
      // Validate required fields
      if (!name || !condition || !action) {
        throw new Error('Missing required fields: name, condition, action are required');
      }
      
      const result = await pool.query(
        `INSERT INTO posting_rules (name, description, condition, action, priority, is_active)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, name, description, condition, action, priority, is_active`,
        [
          name, 
          description || null, 
          condition, 
          action, 
          priority !== undefined ? priority : 0,
          is_active !== undefined ? is_active : true
        ]
      );
      
      console.log('Created rule:', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      console.error('Error in createPostingRule:', error);
      throw error;
    }
  },

  /**
   * Update a posting rule
   */
  async updatePostingRule(id: number, rule: Partial<PostingRule>): Promise<PostingRule | null> {
    try {
      const { name, description, condition, action, priority, is_active } = rule;
      
      // Build dynamic SET clause
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (name !== undefined) {
        updates.push(`name = $${paramIndex++}`);
        values.push(name);
      }
      if (description !== undefined) {
        updates.push(`description = $${paramIndex++}`);
        values.push(description);
      }
      if (condition !== undefined) {
        updates.push(`condition = $${paramIndex++}`);
        values.push(condition);
      }
      if (action !== undefined) {
        updates.push(`action = $${paramIndex++}`);
        values.push(action);
      }
      if (priority !== undefined) {
        updates.push(`priority = $${paramIndex++}`);
        values.push(priority);
      }
      if (is_active !== undefined) {
        updates.push(`is_active = $${paramIndex++}`);
        values.push(is_active);
      }

      if (updates.length === 0) {
        return await this.getPostingRuleById(id);
      }

      values.push(id);
      const query = `
        UPDATE posting_rules 
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING id, name, description, condition, action, priority, is_active
      `;

      const result = await pool.query(query, values);
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error updating posting rule:', error);
      throw error;
    }
  },

  /**
   * Delete a posting rule
   */
  async deletePostingRule(id: number): Promise<boolean> {
    try {
      const result = await pool.query(
        "DELETE FROM posting_rules WHERE id = $1 RETURNING id",
        [id]
      );
      return result.rowCount ? result.rowCount > 0 : false;
    } catch (error) {
      console.error('Error deleting posting rule:', error);
      throw error;
    }
  },

  /**
   * Post a journal entry
   */
  async postJournal(journalEntryId: string) {
    try {
      const ledgerEntries = await ledgerService.createLedgerFromJournal(journalEntryId);
      
      return {
        success: true,
        message: 'Journal posted successfully',
        journalEntryId,
        entries: ledgerEntries,
        postedAt: new Date().toISOString()
      };
    } catch (error: any) {
      console.error('Error posting journal:', error);
      throw new Error(error.message || 'Failed to post journal');
    }
  },

  /**
   * Post a journal entry using a database transaction
   */
  async postJournalLegacy(journalEntryId: string, client?: PoolClient): Promise<void> {
    const useExternalClient = Boolean(client);
    let localClient: PoolClient | undefined;

    try {
      if (!useExternalClient) {
        localClient = await pool.connect();
        client = localClient;
      }

      await client!.query('BEGIN');

      const journalLines = await client!.query(
        `SELECT jl.*, je.date, je.description as journal_description
         FROM journal_lines jl
         JOIN journal_entries je ON jl.journal_entry_id = je.id
         WHERE jl.journal_entry_id = $1`,
        [journalEntryId]
      );

      if (journalLines.rows.length === 0) {
        throw new Error(`No lines found for journal entry ${journalEntryId}`);
      }

      for (const line of journalLines.rows) {
        const accountRes = await client!.query(
          "SELECT type FROM accounts WHERE id = $1",
          [line.account_id]
        );

        if (accountRes.rows.length === 0) {
          throw new Error(`Account ${line.account_id} not found`);
        }

        const accountType = accountRes.rows[0].type;

        const prevBalanceRes = await client!.query(
          "SELECT balance FROM ledger WHERE account_id = $1 ORDER BY date DESC, id DESC LIMIT 1",
          [line.account_id]
        );
        const prevBalance = prevBalanceRes.rows.length ? Number(prevBalanceRes.rows[0].balance) : 0;

        const assetExpenseTypes = ["ASSET", "EXPENSE", "Asset", "Expense"];
        const isAssetExpense = assetExpenseTypes.includes(accountType);
        
        const newBalance = isAssetExpense
          ? prevBalance + Number(line.debit) - Number(line.credit)
          : prevBalance + Number(line.credit) - Number(line.debit);

        await client!.query(
          `INSERT INTO ledger (journal_entry_id, account_id, date, description, debit, credit, balance)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            journalEntryId,
            line.account_id,
            line.date,
            line.description || line.journal_description,
            line.debit,
            line.credit,
            newBalance
          ]
        );
      }

      await client!.query(
        "UPDATE journal_entries SET posted = true WHERE id = $1",
        [journalEntryId]
      );

      await client!.query('COMMIT');
    } catch (error) {
      if (client) {
        await client!.query('ROLLBACK');
      }
      throw error;
    } finally {
      if (localClient) {
        localClient.release();
      }
    }
  },

  /**
   * Reverse a posted journal
   */
  async reverseJournal(journalEntryId: string) {
    throw new Error('Reverse journal functionality not implemented yet');
  },

  /**
   * Apply posting rules to a transaction
   */
  async applyPostingRules(transaction: any): Promise<any> {
    try {
      const rules = await this.getPostingRules();
      const activeRules = rules.filter(rule => rule.is_active);
      activeRules.sort((a, b) => (a.priority || 0) - (b.priority || 0));

      let modifiedTransaction = { ...transaction };

      for (const rule of activeRules) {
        if (rule.condition) {
          try {
            const conditionFn = new Function('transaction', `return ${rule.condition}`);
            const shouldApply = conditionFn(modifiedTransaction);

            if (shouldApply && rule.action) {
              const actionFn = new Function('transaction', `return ${rule.action}`);
              modifiedTransaction = actionFn(modifiedTransaction);
            }
          } catch (e) {
            console.error(`Error applying rule ${rule.name}:`, e);
          }
        }
      }

      return modifiedTransaction;
    } catch (error) {
      console.error('Error applying posting rules:', error);
      throw error;
    }
  }
};

// Export individual functions
export const getPostingRules = postingService.getPostingRules.bind(postingService);
export const getPostingRuleById = postingService.getPostingRuleById.bind(postingService);
export const createPostingRule = postingService.createPostingRule.bind(postingService);
export const updatePostingRule = postingService.updatePostingRule.bind(postingService);
export const deletePostingRule = postingService.deletePostingRule.bind(postingService);
export const postJournal = postingService.postJournal.bind(postingService);
export const postJournalLegacy = postingService.postJournalLegacy.bind(postingService);
export const reverseJournal = postingService.reverseJournal.bind(postingService);
export const applyPostingRules = postingService.applyPostingRules.bind(postingService);