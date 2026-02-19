import pool from "../../../shared/database";
import { Bank } from "./bank.types";

export async function getBanks(): Promise<Bank[]> {
  const result = await pool.query("SELECT * FROM banks");
  return result.rows;
}
