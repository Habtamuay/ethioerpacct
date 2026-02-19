import pool from "../../../shared/database";  // ✅ correct
import { Tax } from "./tax.types";

export async function getTaxes(): Promise<Tax[]> {
  const result = await pool.query("SELECT * FROM taxes ORDER BY id ASC");
  return result.rows;
}
