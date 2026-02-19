// simple-check.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function simpleCheck() {
  try {
    console.log('Checking database...');
    
    // Test connection
    const test = await pool.query('SELECT 1 as test');
    console.log('Database connected successfully');
    
    // Show all tables
    const tables = await pool.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
    );
    console.log('\nTables in database:');
    tables.rows.forEach(t => console.log(' - ' + t.table_name));
    
    // Check posting_rules specifically
    const columns = await pool.query(
      "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'posting_rules'"
    );
    
    if (columns.rows.length > 0) {
      console.log('\nposting_rules columns:');
      columns.rows.forEach(c => console.log(' - ' + c.column_name + ': ' + c.data_type));
    } else {
      console.log('\nposting_rules table not found or has no columns');
    }
    
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

simpleCheck();
