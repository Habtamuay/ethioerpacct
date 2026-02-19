import pool from "../../shared/database";

export async function getInventory() {
  const result = await pool.query("SELECT * FROM inventory_items");
  return result.rows;
}
