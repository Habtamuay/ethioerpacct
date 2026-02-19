import { Request, Response } from "express";
import * as coaService from "./coa.service";

export const getAllAccounts = async (req: Request, res: Response) => {
  try {
    const accounts = await coaService.getAllAccounts();
    res.json(accounts);
  } catch (error: any) {
    console.error("Error fetching accounts:", error);
    res.status(500).json({ error: "Failed to fetch accounts" });
  }
};

export const getAccountById = async (req: Request, res: Response) => {
  try {
    const account = await coaService.getAccountById(String(req.params.id));
    if (!account) {
      return res.status(404).json({ error: "Account not found" });
    }
    res.json(account);
  } catch (error: any) {
    console.error("Error fetching account:", error);
    res.status(500).json({ error: "Failed to fetch account" });
  }
};

export const createAccount = async (req: Request, res: Response) => {
  try {
    const account = await coaService.createAccount(req.body);
    res.status(201).json(account);
  } catch (error: any) {
    console.error("Error creating account:", error);
    res.status(400).json({ error: error.message || "Failed to create account" });
  }
};

export const updateAccount = async (req: Request, res: Response) => {
  try {
    const account = await coaService.updateAccount(String(req.params.id), req.body);
    res.json(account);
  } catch (error: any) {
    console.error("Error updating account:", error);
    res.status(400).json({ error: "Failed to update account" });
  }
};

export const deleteAccount = async (req: Request, res: Response) => {
  try {
    await coaService.deleteAccount(String(req.params.id));
    res.status(204).send();
  } catch (error: any) {
    console.error("Error deleting account:", error);
    res.status(400).json({ error: error.message || "Failed to delete account" });
  }
};

export const getAccountsByType = async (req: Request, res: Response) => {
  try {
    const accounts = await coaService.getAccountsByType(req.params.type as any);
    res.json(accounts);
  } catch (error: any) {
    console.error("Error fetching accounts by type:", error);
    res.status(500).json({ error: "Failed to fetch accounts by type" });
  }
};
