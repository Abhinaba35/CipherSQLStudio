import express from 'express';
import Assignment from '../models/Assignment.js';
import { getPostgresPool } from '../config/postgresql.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();


router.get('/', async (req, res) => {
  const assignments = await Assignment.find({ isActive: true })
    .select('-expectedOutput')
    .sort({ difficulty: 1 });

  res.json({
    success: true,
    data: assignments
  });
});



router.get('/:id', async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .select('-expectedOutput');

    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

    res.json({
      success: true,
      data: assignment
    });
  } catch (error) {
    next(error);
  }
});


router.post('/', requireAuth, async (req, res, next) => {
  const { title, description, difficulty, schemaName, tables, tags } = req.body;

  if (
    !title ||
    !description ||
    !difficulty ||
    !schemaName ||
    !Array.isArray(tables) ||
    tables.length === 0
  ) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields'
    });
  }

  if (!['beginner', 'intermediate', 'advanced'].includes(difficulty)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid difficulty'
    });
  }

  const pool = getPostgresPool();
  let client;

  try {
    client = await pool.connect();

    
    let finalSchemaName = schemaName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_');

    if (!finalSchemaName.startsWith('assignment_')) {
      finalSchemaName = `assignment_${finalSchemaName}`;
    }

    
    const existing = await Assignment.findOne({ schemaName: finalSchemaName });
    if (existing) {
      await Assignment.findByIdAndDelete(existing._id);
    }


    try {
      const dropResult = await client.query(`DROP SCHEMA IF EXISTS ${finalSchemaName} CASCADE`);
      console.log(`Dropped schema (if existed): ${finalSchemaName}`);
    } catch (dropError) {
     
      console.warn(`Warning: Could not drop schema ${finalSchemaName}:`, dropError.message);
    }

   
    await client.query(`CREATE SCHEMA IF NOT EXISTS ${finalSchemaName}`);

    const tableNames = [];
    const tableSchemas = {};

    const mapDataType = (type = 'TEXT') => {
      const map = {
        INT: 'INTEGER',
        INTEGER: 'INTEGER',
        STRING: 'VARCHAR(255)',
        VARCHAR: 'VARCHAR(255)',
        TEXT: 'TEXT',
        BOOLEAN: 'BOOLEAN',
        BOOL: 'BOOLEAN',
        DATE: 'DATE',
        TIMESTAMP: 'TIMESTAMP',
        FLOAT: 'REAL',
        DOUBLE: 'DOUBLE PRECISION',
        DECIMAL: 'DECIMAL(10,2)',
        NUMERIC: 'NUMERIC(10,2)'
      };
      return map[type.toUpperCase()] || 'TEXT';
    };

    
    for (const table of tables) {
      const { tableName, columns, rows } = table;
      if (!tableName || !columns?.length) continue;

      const columnDefs = columns
        .map(col => `${col.columnName} ${mapDataType(col.dataType)}`)
        .join(', ');

      await client.query(`
        DROP TABLE IF EXISTS ${finalSchemaName}.${tableName} CASCADE;
        CREATE TABLE ${finalSchemaName}.${tableName} (${columnDefs});
      `);

      tableNames.push(tableName);
      tableSchemas[tableName] = columns;

      if (rows?.length) {
        const colNames = columns.map(c => c.columnName).join(', ');
        for (const row of rows) {
          const values = columns.map(c => row[c.columnName] ?? null);
          const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
          await client.query(
            `INSERT INTO ${finalSchemaName}.${tableName} (${colNames}) VALUES (${placeholders})`,
            values
          );
        }
      }
    }

   
    const assignment = await Assignment.create({
      title: title.trim(),
      description: description.trim(),
      difficulty,
      schemaName: finalSchemaName,
      tableNames,
      tableSchemas,
      tags: tags || [],
      isActive: true
    });

    res.status(201).json({
      success: true,
      data: assignment,
      message: 'Assignment created successfully'
    });
  } catch (error) {
    next(error);
  } finally {
    if (client) client.release();
  }
});

export default router;
