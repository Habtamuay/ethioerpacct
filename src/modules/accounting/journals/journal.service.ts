import prisma from "../../../prisma";
import { JournalEntry, Prisma } from "@prisma/client";

export interface CreateJournalEntryDto {
  entryNumber: string;
  date: Date;
  description?: string;
  userId: number;
  lines: Array<{
    accountId: string;
    debit: number;
    credit: number;
    description?: string;
  }>;
}

/////////////////////////////////////////////////////
// GET ALL
/////////////////////////////////////////////////////

const getAllJournalEntries = async () => {
  return prisma.journalEntry.findMany({
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      lines: {
        include: {
          account: {
            select: { id: true, code: true, name: true, type: true },
          },
        },
      },
    },
    orderBy: { date: "desc" },
  });
};

/////////////////////////////////////////////////////
// GET BY ID
/////////////////////////////////////////////////////

const getJournalEntryById = async (id: string) => {
  return prisma.journalEntry.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      lines: {
        include: {
          account: {
            select: { id: true, code: true, name: true, type: true },
          },
        },
      },
    },
  });
};

/////////////////////////////////////////////////////
// CREATE (WITH DOUBLE ENTRY VALIDATION)
/////////////////////////////////////////////////////

const createJournalEntry = async (data: CreateJournalEntryDto) => {
  // Validate double-entry accounting
  const totalDebits = data.lines.reduce((sum, l) => sum + l.debit, 0);
  const totalCredits = data.lines.reduce((sum, l) => sum + l.credit, 0);

  if (Math.abs(totalDebits - totalCredits) > 0.01) {
    throw new Error(
      `Double-entry validation failed: Debits (${totalDebits}) != Credits (${totalCredits})`
    );
  }

  return prisma.journalEntry.create({
    data: {
      entryNumber: data.entryNumber,
      date: new Date(data.date),
      description: data.description,
      userId: data.userId,
      lines: {
        create: data.lines.map((line) => ({
          accountId: line.accountId,
          debit: line.debit,
          credit: line.credit,
          description: line.description,
        })),
      },
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
      lines: { include: { account: true } },
    },
  });
};

/////////////////////////////////////////////////////
// UPDATE
/////////////////////////////////////////////////////

const updateJournalEntry = async (id: string, data: Prisma.JournalEntryUpdateInput) => {
  return prisma.journalEntry.update({
    where: { id },
    data,
    include: {
      user: { select: { id: true, name: true, email: true } },
      lines: { include: { account: true } },
    },
  });
};

/////////////////////////////////////////////////////
// DELETE
/////////////////////////////////////////////////////

const deleteJournalEntry = async (id: string) => {
  return prisma.journalEntry.delete({
    where: { id },
  });
};

/////////////////////////////////////////////////////
// GET JOURNAL ENTRIES BY STATUS (DRAFT/POSTED)
/////////////////////////////////////////////////////

const getJournalEntriesByStatus = async (posted: boolean) => {
  return prisma.journalEntry.findMany({
    where: { posted },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      lines: {
        include: {
          account: {
            select: { id: true, code: true, name: true, type: true },
          },
        },
      },
    },
    orderBy: { date: "desc" },
  });
};

/////////////////////////////////////////////////////
// GET DRAFT JOURNALS
/////////////////////////////////////////////////////

const getDraftJournals = async () => {
  return getJournalEntriesByStatus(false);
};

/////////////////////////////////////////////////////
// GET POSTED JOURNALS
/////////////////////////////////////////////////////

const getPostedJournals = async () => {
  return getJournalEntriesByStatus(true);
};

/////////////////////////////////////////////////////
// EXPORT SERVICE OBJECT
/////////////////////////////////////////////////////

export const journalService = {
  getAllJournalEntries,
  getJournalEntryById,
  createJournalEntry,
  updateJournalEntry,
  deleteJournalEntry,
  getJournalEntriesByStatus,
  getDraftJournals,
  getPostedJournals
};

// For backward compatibility, also export individual functions
export {
  getAllJournalEntries,
  getJournalEntryById,
  createJournalEntry,
  updateJournalEntry,
  deleteJournalEntry,
  getJournalEntriesByStatus,
  getDraftJournals,
  getPostedJournals
};