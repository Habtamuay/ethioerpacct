export interface PostingRule {
  id: number;
  name: string;
  description?: string;
  condition: string;
  action: string;
  priority: number;
  is_active: boolean;  // Changed from is_available
}