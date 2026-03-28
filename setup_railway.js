/**
 * setup_railway.js — One-time setup for Railway cloud database.
 * Usage: node setup_railway.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const fs    = require('fs');
const path  = require('path');

(async () => {
  // Use the connection URL from Railway
  const connectionUrl = process.env.MYSQL_PUBLIC_URL || process.env.MYSQL_URL;

  if (!connectionUrl) {
    console.error('❌ Error: MYSQL_PUBLIC_URL or MYSQL_URL environment variable is missing.');
    console.log('Please make sure you have added your Railway connection URL to your .env file or Vercel settings.');
    process.exit(1);
  }

  try {
    console.log('⏳ Connecting to Railway MySQL...');
    const conn = await mysql.createConnection({
      uri: connectionUrl,
      multipleStatements: true,
      timezone: '+05:30'
    });

    console.log('✅ Connected! Initializing tables and seeding menu items...');
    
    // Read the schema file
    const sqlPath = path.join(__dirname, 'database', 'schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    // Execute the SQL
    await conn.query(sql);
    
    console.log('🎉 SUCCESS! Your Railway database is now ready.');
    console.log('🚀 You can now start your server.');
    
    await conn.end();
  } catch (err) {
    console.error('❌ Setup failed:', err.message);
    if (err.message.includes('ECONNREFUSED')) {
      console.log('\n💡 Tip: Check if you are using the PUBLIC URL (not internal) for remote connections.');
    }
  }
})();
