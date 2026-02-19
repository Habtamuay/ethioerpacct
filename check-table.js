// check-table.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function checkTable() {
  try {
    console.log('\n📊 posting_rules table columns:');
    console.log('=================================');
    
    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'posting_rules'
      ORDER BY ordinal_position;
    `);
    
    if (result.rows.length === 0) {
      console.log('❌ Table "posting_rules" does not exist!');
    } else {
      result.rows.forEach(col => {
        console.log(`  ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      });
    }
    
    // Also check if there's any data
    if (result.rows.length > 0) {
      const data = await pool.query('SELECT COUNT(*) FROM posting_rules');
      console.log(`\n📝 Total records: ${data.rows[0].count}`);
    }
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await pool.end();
  }
}

checkTable();