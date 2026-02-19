-- CreateTable
CREATE TABLE "ledger" (
    "id" TEXT NOT NULL,
    "journalEntryId" TEXT NOT NULL,
    "journalLineId" TEXT,
    "accountId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "debit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "credit" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "balance" DOUBLE PRECISION,
    "postedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ledger_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ledger_journalLineId_key" ON "ledger"("journalLineId");

-- CreateIndex
CREATE INDEX "ledger_accountId_idx" ON "ledger"("accountId");

-- CreateIndex
CREATE INDEX "ledger_date_idx" ON "ledger"("date");

-- CreateIndex
CREATE INDEX "ledger_journalEntryId_idx" ON "ledger"("journalEntryId");

-- AddForeignKey
ALTER TABLE "ledger" ADD CONSTRAINT "ledger_journalEntryId_fkey" FOREIGN KEY ("journalEntryId") REFERENCES "journal_entries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledger" ADD CONSTRAINT "ledger_journalLineId_fkey" FOREIGN KEY ("journalLineId") REFERENCES "journal_lines"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ledger" ADD CONSTRAINT "ledger_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
