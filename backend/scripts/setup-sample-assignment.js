import dotenv from 'dotenv';
import mongoose from 'mongoose';
import pg from 'pg';
import Assignment from '../models/Assignment.js';

dotenv.config();

const { Pool } = pg;

async function setupSampleAssignment() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    const pool = new Pool({
      host: process.env.POSTGRES_HOST || 'localhost',
      port: process.env.POSTGRES_PORT || 5432,
      database: process.env.POSTGRES_DB || 'cipher_sql_studio',
      user: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || '',
    });

    console.log('Connected to PostgreSQL');
    const schemaName = 'assignment_employees';
    await pool.query(`CREATE SCHEMA IF NOT EXISTS ${schemaName}`);
    console.log(`Created schema: ${schemaName}`);
    await pool.query(`SET search_path TO ${schemaName}`);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        department VARCHAR(50) NOT NULL,
        salary DECIMAL(10, 2) NOT NULL,
        hire_date DATE NOT NULL
      )
    `);
    console.log('Created employees table');
    await pool.query(`
      INSERT INTO employees (name, department, salary, hire_date) VALUES
      ('John Doe', 'Engineering', 75000, '2020-01-15'),
      ('Jane Smith', 'Marketing', 65000, '2019-03-20'),
      ('Bob Johnson', 'Engineering', 80000, '2018-06-10'),
      ('Alice Williams', 'Sales', 60000, '2021-02-01'),
      ('Charlie Brown', 'Engineering', 90000, '2017-11-05'),
      ('Diana Prince', 'Marketing', 70000, '2020-08-12')
      ON CONFLICT DO NOTHING
    `);
    console.log('Inserted sample data');

    const assignment = new Assignment({
      title: 'Find Employees by Department',
      description: 'Write a SQL query to find all employees in the Engineering department. Display their name, salary, and hire date.',
      difficulty: 'beginner',
      schemaName: schemaName,
      tableNames: ['employees'],
      tableSchemas: new Map([
        ['employees', [
          { columnName: 'id', dataType: 'INTEGER' },
          { columnName: 'name', dataType: 'VARCHAR' },
          { columnName: 'department', dataType: 'VARCHAR' },
          { columnName: 'salary', dataType: 'DECIMAL' },
          { columnName: 'hire_date', dataType: 'DATE' }
        ]]
      ]),
      tags: ['SELECT', 'WHERE', 'filtering'],
      isActive: true
    });

    await assignment.save();
    console.log('Created assignment in MongoDB:', assignment._id);

    await pool.end();
    await mongoose.disconnect();

    console.log('\nSample assignment setup complete!');
    console.log(`\nAssignment ID: ${assignment._id}`);
    console.log(`Schema: ${schemaName}`);
    console.log('\nYou can now test the platform with this assignment.');

  } catch (error) {
    console.error('Error setting up sample assignment:', error);
    process.exit(1);
  }
}

setupSampleAssignment();


