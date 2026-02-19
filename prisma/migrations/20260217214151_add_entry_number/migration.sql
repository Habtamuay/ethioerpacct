/*
  Warnings:

  - A unique constraint covering the columns `[entryNumber]` on the table `journal_entries` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `entryNumber` to the `journal_entries` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "journal_entries" ADD COLUMN     "entryNumber" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "journal_entries_entryNumber_key" ON "journal_entries"("entryNumber");
