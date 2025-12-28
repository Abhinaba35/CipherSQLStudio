import pg from 'pg';
const { Pool } = pg;

let postgresPool = null;

export const connectPostgreSQL = async () => {
  try {
    if (postgresPool) {
      return postgresPool;
    }

    const config = {
      host: process.env.POSTGRES_HOST || 'localhost',
      port: process.env.POSTGRES_PORT || 5432,
      database: process.env.POSTGRES_DB || 'cipher_sql_studio',
      user: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || '',
      max: 20, 
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    };

    postgresPool = new Pool(config);


    const client = await postgresPool.connect();
    console.log('PostgreSQL connected successfully');
    client.release();

    return postgresPool;
  } catch (error) {
    console.error('PostgreSQL connection error:', error);
    throw error;
  }
};

export const getPostgresPool = () => {
  if (!postgresPool) {
    throw new Error('PostgreSQL pool not initialized. Call connectPostgreSQL() first.');
  }
  return postgresPool;
};


export const ensureUserSchema = async (userId) => {
  const pool = getPostgresPool();
  const schemaName = `user_${userId}`;

  try {
    
    const checkQuery = `
      SELECT schema_name 
      FROM information_schema.schemata 
      WHERE schema_name = $1
    `;
    const result = await pool.query(checkQuery, [schemaName]);

    if (result.rows.length === 0) {
      
      await pool.query(`CREATE SCHEMA IF NOT EXISTS ${schemaName}`);
      console.log(`📦 Created schema: ${schemaName}`);
    }

    return schemaName;
  } catch (error) {
    console.error(`Error ensuring schema for user ${userId}:`, error);
    throw error;
  }
};


