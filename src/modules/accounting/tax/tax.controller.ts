import { Request, Response } from "express";
import { getTaxes } from "./tax.service";

export async function getAllTaxes(req: Request, res: Response) {
  try {
    const taxes = await getTaxes();
    res.json(taxes);
  } catch (err: any) {
    console.error("Error fetching taxes:", err);
    res.status(500).json({ error: "Failed to fetch taxes" });
  }
}
