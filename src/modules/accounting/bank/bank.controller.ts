import { Request, Response } from "express";
import { getBanks } from "./bank.service";

export const getAllBanks = async (req: Request, res: Response) => {
  try {
    const banks = await getBanks();
    res.status(200).json(banks);
  } catch (error) {
    console.error("Error fetching banks:", error);
    res.status(500).json({ error: "Failed to fetch banks" });
  }
};
