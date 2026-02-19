// backend/src/seed.ts
import { PrismaClient, AccountType, UserRole } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      password: adminPassword,
      name: "Admin User",
      role: UserRole.ADMIN  // Use enum
    }
  });
  console.log('✅ Created/Found admin user:', admin.email);

  // Create a regular user for testing
  const userPassword = await bcrypt.hash("user123", 10);
  const regularUser = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      password: userPassword,
      name: "Regular User",
      role: UserRole.USER  // Use enum
    }
  });
  console.log('✅ Created/Found regular user:', regularUser.email);

  // Seed Chart of Accounts - Using proper enums
  const accounts = [
    // ASSETS (1000-1999)
    { 
      code: "1000", 
      name: "Cash", 
      type: AccountType.ASSET,  // Use enum, not string
      description: "Cash on hand and in bank"
    },
    { 
      code: "1100", 
      name: "Accounts Receivable", 
      type: AccountType.ASSET,
      description: "Money owed by customers"
    },
    { 
      code: "1200", 
      name: "Inventory", 
      type: AccountType.ASSET,
      description: "Goods available for sale"
    },
    { 
      code: "1300", 
      name: "Prepaid Expenses", 
      type: AccountType.ASSET,
      description: "Payments made in advance"
    },
    { 
      code: "1400", 
      name: "Fixed Assets", 
      type: AccountType.ASSET,
      description: "Long-term tangible assets"
    },
    
    // LIABILITIES (2000-2999)
    { 
      code: "2000", 
      name: "Accounts Payable", 
      type: AccountType.LIABILITY,
      description: "Money owed to suppliers"
    },
    { 
      code: "2100", 
      name: "Accrued Expenses", 
      type: AccountType.LIABILITY,
      description: "Expenses incurred but not paid"
    },
    { 
      code: "2200", 
      name: "Short-term Loans", 
      type: AccountType.LIABILITY,
      description: "Loans due within one year"
    },
    
    // EQUITY (3000-3999)
    { 
      code: "3000", 
      name: "Owner's Equity", 
      type: AccountType.EQUITY,
      description: "Owner's investment"
    },
    { 
      code: "3100", 
      name: "Retained Earnings", 
      type: AccountType.EQUITY,
      description: "Accumulated profits"
    },
    
    // REVENUE (4000-4999)
    { 
      code: "4000", 
      name: "Sales Revenue", 
      type: AccountType.REVENUE,
      description: "Income from sales"
    },
    { 
      code: "4100", 
      name: "Service Revenue", 
      type: AccountType.REVENUE,
      description: "Income from services"
    },
    
    // EXPENSES (5000-5999)
    { 
      code: "5000", 
      name: "Cost of Goods Sold", 
      type: AccountType.EXPENSE,
      description: "Direct costs of goods sold"
    },
    { 
      code: "5100", 
      name: "Operating Expenses", 
      type: AccountType.EXPENSE,
      description: "Daily operational costs"
    },
    { 
      code: "5200", 
      name: "Rent Expense", 
      type: AccountType.EXPENSE,
      description: "Rent payments"
    },
    { 
      code: "5300", 
      name: "Utilities Expense", 
      type: AccountType.EXPENSE,
      description: "Electricity, water, internet"
    }
  ];

  console.log('\n📊 Seeding Chart of Accounts...');
  
  for (const account of accounts) {
    try {
      // Check if account exists by code
      const existingAccount = await prisma.account.findUnique({
        where: { code: account.code }
      });

      if (!existingAccount) {
        const newAccount = await prisma.account.create({
          data: {
            code: account.code,
            name: account.name,
            type: account.type,  // Now using enum
            description: account.description,
            userId: admin.id
          }
        });
        console.log(`  ✅ Created: ${newAccount.code} - ${newAccount.name} (${newAccount.type})`);
      } else {
        console.log(`  ⏭️  Exists: ${account.code} - ${account.name}`);
      }
    } catch (error) {
      console.error(`  ❌ Error creating account ${account.code}:`, error);
    }
  }

  // Seed Inventory Items
  console.log('\n📦 Seeding Inventory Items...');
  
  const inventoryItems = [
    {
      itemCode: "ITEM001",
      itemName: "Laptop Computer",
      description: "High-performance laptop",
      category: "Electronics",
      unitOfMeasure: "piece",
      quantity: 10,
      unitPrice: 999.99,
      reorderLevel: 3
    },
    {
      itemCode: "ITEM002",
      itemName: "Office Desk",
      description: "Standard office desk",
      category: "Furniture",
      unitOfMeasure: "piece",
      quantity: 5,
      unitPrice: 299.99,
      reorderLevel: 2
    },
    {
      itemCode: "ITEM003",
      itemName: "Printer Paper",
      description: "A4 printer paper, 500 sheets",
      category: "Office Supplies",
      unitOfMeasure: "ream",
      quantity: 50,
      unitPrice: 5.99,
      reorderLevel: 10
    }
  ];

  for (const item of inventoryItems) {
    try {
      const existingItem = await prisma.inventoryItem.findUnique({
        where: { itemCode: item.itemCode }
      });

      if (!existingItem) {
        const newItem = await prisma.inventoryItem.create({
          data: item
        });
        console.log(`  ✅ Created: ${newItem.itemCode} - ${newItem.itemName}`);
      } else {
        console.log(`  ⏭️  Exists: ${item.itemCode} - ${item.itemName}`);
      }
    } catch (error) {
      console.error(`  ❌ Error creating inventory item ${item.itemCode}:`, error);
    }
  }

  // Create a sample journal entry
  console.log('\n📝 Creating sample journal entry...');
  
  try {
    // Get cash and sales revenue accounts
    const cashAccount = await prisma.account.findUnique({
      where: { code: "1000" }
    });
    const salesAccount = await prisma.account.findUnique({
      where: { code: "4000" }
    });

    if (cashAccount && salesAccount) {
      // Check if sample entry already exists
      const existingEntry = await prisma.journalEntry.findUnique({
        where: { entryNumber: "JE-2026-0001" }
      });

      if (!existingEntry) {
        const journalEntry = await prisma.journalEntry.create({
          data: {
            entryNumber: "JE-2026-0001",
            description: "Sample journal entry - Cash sale",
            date: new Date(),
            posted: false,
            userId: admin.id,
            lines: {
              create: [
                {
                  accountId: cashAccount.id,
                  debit: 1000.00,
                  credit: 0,
                  description: "Cash received"
                },
                {
                  accountId: salesAccount.id,
                  debit: 0,
                  credit: 1000.00,
                  description: "Sales revenue"
                }
              ]
            }
          },
          include: {
            lines: true
          }
        });
        console.log(`  ✅ Created sample journal entry: ${journalEntry.entryNumber}`);
        console.log(`     Debit: $1000.00 (Cash) → Credit: $1000.00 (Sales Revenue)`);
      } else {
        console.log(`  ⏭️  Sample journal entry already exists`);
      }
    } else {
      console.log('  ⚠️  Required accounts not found for sample journal entry');
    }
  } catch (error) {
    console.error('  ❌ Error creating sample journal entry:', error);
  }

  console.log('\n✅ Seeding completed successfully!');
  console.log('\n📋 Summary:');
  console.log(`   - Users: admin@example.com / admin123, user@example.com / user123`);
  console.log(`   - Accounts: ${accounts.length} chart of accounts created`);
  console.log(`   - Inventory: ${inventoryItems.length} sample items`);
  console.log(`   - Journal: Sample entry created`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });