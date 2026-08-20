const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Database configuration — Singleton connection pool for Neon DB (PostgreSQL).
 * Uses SSL for secure remote connections.
 */
class Database {
  constructor() {
    if (Database.instance) {
      return Database.instance;
    }

    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    this.pool.on('error', (err) => {
      console.error('❌ Unexpected database pool error:', err.message);
    });

    Database.instance = this;
  }

  /**
   * Execute a parameterized SQL query.
   * @param {string} text - SQL query string with $1, $2, ... placeholders.
   * @param {Array} params - Parameter values.
   * @returns {Promise<import('pg').QueryResult>}
   */
  async query(text, params) {
    const start = Date.now();
    const result = await this.pool.query(text, params);
    const duration = Date.now() - start;
    console.log(`📊 Query executed in ${duration}ms | Rows: ${result.rowCount}`);
    return result;
  }

  /**
   * Initialize the database schema — creates tables if they do not exist.
   */
  async initialize() {
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    try {
      await this.query(createUsersTable);
      console.log('✅ Database initialized — users table ready.');
    } catch (err) {
      console.error('❌ Failed to initialize database:', err.message);
      throw err;
    }
  }

  /**
   * Gracefully close all connections in the pool.
   */
  async close() {
    await this.pool.end();
    console.log('🔌 Database pool closed.');
  }
}

// Export a singleton instance
module.exports = new Database();
