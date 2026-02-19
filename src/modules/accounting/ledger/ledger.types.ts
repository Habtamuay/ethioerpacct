export interface LedgerEntry {
  id: string;
  date: Date;
  account_id: string;  // Changed from number to string for UUID
  debit: number;
  credit: number;
  balance: number;
}