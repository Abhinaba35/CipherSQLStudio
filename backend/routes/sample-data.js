import express from 'express';
import { getPostgresPool } from '../config/postgresql.js';
import Assignment from '../models/Assignment.js';

const router = express.Router();

router.get('/:assignmentId', async (req, res, next) => {
  const pool = getPostgresPool();
  let client = null;

  try {
    const { assignmentId } = req.params;

    
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

    client = await pool.connect();

    const sampleData = {};

    for (const tableName of assignment.tableNames) {
      try {
        const result = await client.query(
          `SELECT * FROM ${assignment.schemaName}.${tableName} LIMIT 10`
        );
        sampleData[tableName] = {
          columns: result.fields.map(field => field.name),
          rows: result.rows
        };
      } catch (tableError) {
        console.error(`Error fetching data from table ${tableName}:`, tableError);
        sampleData[tableName] = {
          columns: [],
          rows: [],
          error: 'Failed to fetch data'
        };
      }
    }

    res.json({
      success: true,
      data: sampleData
    });
  } catch (error) {
    next(error);
  } finally {
    if (client) {
      client.release();
    }
  }
});

export default router;

