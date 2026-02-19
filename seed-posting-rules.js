// seed-posting-rules.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedPostingRules() {
  console.log('🌱 Seeding posting rules...');

  const rules = [
    {
      name: 'Auto-populate Line Description',
      description: 'If a journal line has no description, use the journal description',
      condition: 'line.description === null || line.description === ""',
      action: 'line.description = journal.description',
      priority: 10,
      is_active: true
    },
    {
      name: 'Validate Debits Equal Credits',
      description: 'Ensure journal is balanced before posting',
      condition: 'Math.abs(totalDebits - totalCredits) > 0.01',
      action: 'throw new Error("Journal is not balanced")',
      priority: 5,
      is_active: true
    },
    {
      name: 'Default Date to Today',
      description: 'If no date provided, use current date',
      condition: '!journal.date',
      action: 'journal.date = new Date()',
      priority: 20,
      is_active: true
    },
    {
      name: 'Auto-generate Entry Number',
      description: 'Generate entry number if not provided',
      condition: '!journal.entryNumber',
      action: 'journal.entryNumber = `JE-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`',
      priority: 15,
      is_active: false
    },
    {
      name: 'Round to 2 Decimals',
      description: 'Round all amounts to 2 decimal places',
      condition: 'line.debit || line.credit',
      action: 'if(line.debit) line.debit = Math.round(line.debit * 100) / 100; if(line.credit) line.credit = Math.round(line.credit * 100) / 100;',
      priority: 30,
      is_active: true
    }
  ];

  for (const rule of rules) {
    try {
      const existing = await prisma.postingRule.findFirst({
        where: { name: rule.name }
      });

      if (!existing) {
        await prisma.postingRule.create({
          data: rule
        });
        console.log(`✅ Created rule: ${rule.name}`);
      } else {
        console.log(`⏭️  Rule already exists: ${rule.name}`);
      }
    } catch (error) {
      console.error(`❌ Error creating rule ${rule.name}:`, error.message);
    }
  }

  // Show all rules
  const allRules = await prisma.postingRule.findMany({
    orderBy: { priority: 'asc' }
  });

  console.log('\n📋 Current Posting Rules:');
  console.log('=========================');
  allRules.forEach(rule => {
    console.log(`\n[${rule.priority}] ${rule.name} ${rule.is_active ? '✅' : '⭕'}`);
    console.log(`   ${rule.description}`);
  });

  await prisma.$disconnect();
}

seedPostingRules()
  .catch(e => {
    console.error('Error seeding rules:', e);
    process.exit(1);
  });