import dotenv from 'dotenv';
import mongoose from 'mongoose';
import pg from 'pg';
import Assignment from '../models/Assignment.js';

dotenv.config();

const { Pool } = pg;

const assignmentsData = [
  {
    "title": "Find High Salary Employees",
    "description": "Easy",
    "question": "List all employees earning more than 50,000",
    "sampleTables": [
      {
        "tableName": "employees",
        "columns": [
          { "columnName": "id", "dataType": "INTEGER" },
          { "columnName": "name", "dataType": "TEXT" },
          { "columnName": "salary", "dataType": "INTEGER" },
          { "columnName": "department", "dataType": "TEXT" }
        ],
        "rows": [
          { "id": 1, "name": "Alice", "salary": 45000, "department": "HR" },
          { "id": 2, "name": "Bob", "salary": 60000, "department": "Engineering" },
          { "id": 3, "name": "Charlie", "salary": 75000, "department": "Engineering" },
          { "id": 4, "name": "Diana", "salary": 48000, "department": "Sales" }
        ]
      }
    ],
    "expectedOutput": {
      "type": "table",
      "value": [
        { "id": 2, "name": "Bob", "salary": 60000, "department": "Engineering" },
        { "id": 3, "name": "Charlie", "salary": 75000, "department": "Engineering" }
      ]
    }
  },
  {
    "title": "Department-wise Employee Count",
    "description": "Medium",
    "question": "Find the number of employees in each department",
    "sampleTables": [
      {
        "tableName": "employees",
        "columns": [
          { "columnName": "id", "dataType": "INTEGER" },
          { "columnName": "name", "dataType": "TEXT" },
          { "columnName": "department", "dataType": "TEXT" }
        ],
        "rows": [
          { "id": 1, "name": "Alice", "department": "HR" },
          { "id": 2, "name": "Bob", "department": "Engineering" },
          { "id": 3, "name": "Charlie", "department": "Engineering" },
          { "id": 4, "name": "Diana", "department": "Sales" },
          { "id": 5, "name": "Eve", "department": "Sales" }
        ]
      }
    ],
    "expectedOutput": {
      "type": "table",
      "value": [
        { "department": "HR", "count": 1 },
        { "department": "Engineering", "count": 2 },
        { "department": "Sales", "count": 2 }
      ]
    }
  },
  {
    "title": "Total Order Value per Customer",
    "description": "Medium",
    "question": "Find total order value for each customer",
    "sampleTables": [
      {
        "tableName": "customers",
        "columns": [
          { "columnName": "id", "dataType": "INTEGER" },
          { "columnName": "name", "dataType": "TEXT" }
        ],
        "rows": [
          { "id": 1, "name": "Aman" },
          { "id": 2, "name": "Saurabh" }
        ]
      },
      {
        "tableName": "orders",
        "columns": [
          { "columnName": "id", "dataType": "INTEGER" },
          { "columnName": "customer_id", "dataType": "INTEGER" },
          { "columnName": "amount", "dataType": "REAL" }
        ],
        "rows": [
          { "id": 1, "customer_id": 1, "amount": 1200.5 },
          { "id": 2, "customer_id": 1, "amount": 800.0 },
          { "id": 3, "customer_id": 2, "amount": 1500.0 }
        ]
      }
    ],
    "expectedOutput": {
      "type": "table",
      "value": [
        { "name": "Aman", "total_amount": 2000.5 },
        { "name": "Saurabh", "total_amount": 1500.0 }
      ]
    }
  },
  {
    "title": "Highest Paid Employee",
    "description": "Hard",
    "question": "Find the employee(s) with the highest salary",
    "sampleTables": [
      {
        "tableName": "employees",
        "columns": [
          { "columnName": "id", "dataType": "INTEGER" },
          { "columnName": "name", "dataType": "TEXT" },
          { "columnName": "salary", "dataType": "INTEGER" }
        ],
        "rows": [
          { "id": 1, "name": "Alice", "salary": 70000 },
          { "id": 2, "name": "Bob", "salary": 85000 },
          { "id": 3, "name": "Charlie", "salary": 85000 }
        ]
      }
    ],
    "expectedOutput": {
      "type": "table",
      "value": [
        { "id": 2, "name": "Bob", "salary": 85000 },
        { "id": 3, "name": "Charlie", "salary": 85000 }
      ]
    }
  }
];

const mapDataType = (dataType) => {
  const typeMap = {
    'INTEGER': 'INTEGER',
    'TEXT': 'TEXT',
    'REAL': 'REAL',
    'DECIMAL': 'DECIMAL(10, 2)',
    'VARCHAR': 'VARCHAR(255)',
    'DATE': 'DATE'
  };
  return typeMap[dataType] || 'TEXT';
};

async function createPostgresSchema(pool, schemaName, sampleTables) {
  
  await pool.query(`CREATE SCHEMA IF NOT EXISTS ${schemaName}`);
  console.log(`Created schema: ${schemaName}`);

  await pool.query(`SET search_path TO ${schemaName}`);

  for (const table of sampleTables) {
    const { tableName, columns, rows } = table;
    const columnDefs = columns.map(col => {
      const pgType = mapDataType(col.dataType);
      return `${col.columnName} ${pgType}`;
    }).join(', ');

    await pool.query(`
      DROP TABLE IF EXISTS ${tableName};
      CREATE TABLE ${tableName} (
        ${columnDefs}
      )
    `);
    console.log(`  📊 Created table: ${tableName}`);

    if (rows && rows.length > 0) {
      const columnNames = columns.map(c => c.columnName).join(', ');
      const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');

      for (const row of rows) {
        const values = columns.map(col => row[col.columnName]);
        await pool.query(
          `INSERT INTO ${tableName} (${columnNames}) VALUES (${placeholders})`,
          values
        );
      }
      console.log(`  💾 Inserted ${rows.length} rows into ${tableName}`);
    }
  }
}

function mapToAssignmentModel(data, index) {
  const difficultyMap = {
    'Easy': 'beginner',
    'Medium': 'intermediate',
    'Hard': 'advanced'
  };

  const schemaName = `assignment_${index + 1}`;
  const tableNames = data.sampleTables.map(t => t.tableName);
 
  const tableSchemas = new Map();
  data.sampleTables.forEach(table => {
    tableSchemas.set(table.tableName, table.columns);
  });

  return {
    title: data.title,
    description: `${data.description} - ${data.question}`, 
    difficulty: difficultyMap[data.description] || 'beginner',
    schemaName: schemaName,
    tableNames: tableNames,
    tableSchemas: tableSchemas,
    expectedOutput: data.expectedOutput,
    tags: extractTags(data.question, data.sampleTables),
    isActive: true
  };
}

function extractTags(question, sampleTables) {
  const tags = [];
  const questionLower = question.toLowerCase();

  if (questionLower.includes('count') || questionLower.includes('number')) {
    tags.push('COUNT', 'GROUP BY');
  }
  if (questionLower.includes('total') || questionLower.includes('sum')) {
    tags.push('SUM', 'GROUP BY');
  }
  if (questionLower.includes('highest') || questionLower.includes('max')) {
    tags.push('MAX', 'subquery');
  }
  if (questionLower.includes('more than') || questionLower.includes('greater')) {
    tags.push('WHERE', 'comparison');
  }
  if (sampleTables.length > 1) {
    tags.push('JOIN');
  }

  if (tags.length === 0) {
    tags.push('SELECT', 'WHERE');
  }

  return [...new Set(tags)]; 
}

async function seedAssignments() {
  let mongoConnection = null;
  let pool = null;

  try {
    console.log('Connecting to MongoDB...');
    mongoConnection = await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    console.log('Connecting to PostgreSQL...');
    pool = new Pool({
      host: process.env.POSTGRES_HOST || 'localhost',
      port: process.env.POSTGRES_PORT || 5432,
      database: process.env.POSTGRES_DB || 'cipher_sql_studio',
      user: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || '',
    });
    console.log('Connected to PostgreSQL');

    console.log('\nClearing existing assignments...');
    await Assignment.deleteMany({});
    console.log('Cleared existing assignments');

    console.log('\nProcessing assignments...\n');
    
    for (let i = 0; i < assignmentsData.length; i++) {
      const data = assignmentsData[i];
      console.log(`\n[${i + 1}/${assignmentsData.length}] ${data.title}`);

      const schemaName = `assignment_${i + 1}`;
      await createPostgresSchema(pool, schemaName, data.sampleTables);
      const assignmentData = mapToAssignmentModel(data, i);
      const assignment = new Assignment(assignmentData);
      await assignment.save();
      console.log(`Created assignment in MongoDB: ${assignment._id}`);
    }

    console.log('\nAll assignments seeded successfully!');
    console.log(`\nSummary:`);
    console.log(`   - ${assignmentsData.length} assignments created`);
    console.log(`   - ${assignmentsData.length} PostgreSQL schemas created`);
    console.log(`\nYou can now test the platform with these assignments.`);

  } catch (error) {
    console.error('Error seeding assignments:', error);
    process.exit(1);
  } finally {
    if (pool) {
      await pool.end();
    }
    if (mongoConnection) {
      await mongoose.disconnect();
    }
  }
}

seedAssignments();


