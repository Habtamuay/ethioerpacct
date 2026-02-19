// check-ledger.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function checkLedger() {
  try {
    console.log('Checking ledger table...');
    
    // Check if table exists
    const tableCheck = await pool.query(
      "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'ledger')"
    );
    console.log('Ledger table exists:', tableCheck.rows[0].exists);
    
    if (tableCheck.rows[0].exists) {
      // Count records
      const count = await pool.query('SELECT COUNT(*) FROM ledger');
      console.log('Total records:', count.rows[0].count);
      
      // Show columns
      const columns = await pool.query(
        "SELECT column_name FROM information_schema.columns WHERE table_name = 'ledger' ORDER BY ordinal_position"
      );
      console.log('\nColumns:', columns.rows.map(c => c.column_name).join(', '));
      
      // Show sample
      const sample = await pool.query('SELECT * FROM ledger LIMIT 3');
      console.log('\nSample records:', JSON.stringify(sample.rows, null, 2));
    } else {
      console.log('❌ Ledger table does not exist!');
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

checkLedger();
