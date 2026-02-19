// fix-updated-at.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function fixUpdatedAt() {
  try {
    console.log('Fixing updated_at column...');
    
    // Set default value for updated_at
    await pool.query(
      ALTER TABLE posting_rules 
      ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;
    );
    
    console.log('✅ Default value set for updated_at');
    
    // Update any existing null values
    await pool.query(
      UPDATE posting_rules 
      SET updated_at = created_at 
      WHERE updated_at IS NULL;
    );
    
    console.log('✅ Fixed existing null values');
    
    // Verify the fix
    const result = await pool.query(
      SELECT column_name, column_default 
      FROM information_schema.columns 
      WHERE table_name = 'posting_rules' 
      AND column_name = 'updated_at';
    );
    
    console.log('\n📊 updated_at column now has default:', result.rows[0].column_default);
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await pool.end();
  }
}

fixUpdatedAt();
