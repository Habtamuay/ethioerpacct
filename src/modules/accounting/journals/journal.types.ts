export interface JournalEntry {
  id: number;
  date: Date;
  account_id: number;
  debit: number;
  credit: number;
  description?: string;
}
