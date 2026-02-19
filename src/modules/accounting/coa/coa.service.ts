import prisma from "../../../prisma";
import { Account, AccountType } from "@prisma/client";

/**
 * Get all accounts
 */
export const getAllAccounts = async (): Promise<Account[]> => {
  return prisma.account.findMany();
};

/**
 * Get account by ID
 */
export const getAccountById = async (
  id: string
): Promise<Account | null> => {
  return prisma.account.findUnique({
    where: { id },
  });
};

/**
 * Create a new account
 */
export const createAccount = async (
  data: Omit<Account, "id" | "createdAt" | "updatedAt">
): Promise<Account> => {
  return prisma.account.create({
    data,
  });
};

/**
 * Update an account
 */
export const updateAccount = async (
  id: string,
  data: Partial<Omit<Account, "id" | "createdAt" | "updatedAt">>
): Promise<Account> => {
  return prisma.account.update({
    where: { id },
    data,
  });
};

/**
 * Get accounts by type
 */
export const getAccountsByType = async (
  type: AccountType
): Promise<Account[]> => {
  return prisma.account.findMany({
    where: { type },
  });
};

/**
 * Delete account
 */
export const deleteAccount = async (id: string): Promise<Account> => {
  return prisma.account.delete({
    where: { id },
  });
};
