export interface Account {
  id: number;
  code: string;
  name: string;
  type: string; // e.g. Asset, Liability, Equity, Revenue, Expense
  created_at?: Date;
  updated_at?: Date;
}
