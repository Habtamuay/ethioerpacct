// src/test-prisma.ts
import prisma from './prisma'

async function main() {
  try {
    // Test connection
    await prisma.$connect()
    console.log('✅ Connected to database successfully!')
    
    // Create a test user
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User',
        password: 'hashed_password_here', // In real app, hash passwords!
        role: 'ADMIN',
      },
    })
    console.log('✅ Created user:', user)
    
    // Create sample accounts
    const cashAccount = await prisma.account.create({
      data: {
        code: '1000',
        name: 'Cash',
        type: 'ASSET',
        description: 'Cash in hand',
        balance: 0,
        userId: user.id,
      },
    })
    
    const revenueAccount = await prisma.account.create({
      data: {
        code: '4000',
        name: 'Service Revenue',
        type: 'REVENUE',
        description: 'Revenue from services',
        balance: 0,
        userId: user.id,
      },
    })
    
    console.log('✅ Created accounts:', { cashAccount, revenueAccount })
    
    // Create a journal entry
    const journalEntry = await prisma.journalEntry.create({
      data: {
        entryNumber: 'JE-001',
        date: new Date(),
        description: 'Initial capital investment',
        userId: user.id,
        lines: {
          create: [
            {
              accountId: cashAccount.id,
              debit: 10000,
              credit: 0,
              description: 'Capital invested in cash',
            },
            {
              accountId: revenueAccount.id,
              debit: 0,
              credit: 10000,
              description: 'Capital investment',
            },
          ],
        },
      },
      include: {
        lines: true,
      },
    })
    
    console.log('✅ Created journal entry:', journalEntry)
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()