import express from 'express';
import expressRateLimit from 'express-rate-limit';
import { getPostgresPool } from '../config/postgresql.js';
import { validateSQL, sanitizeSQL } from '../utils/sqlValidator.js';
import Assignment from '../models/Assignment.js';

const router = express.Router();


const queryRateLimiter = expressRateLimit({
  windowMs: 60 * 1000, 
  max: 30,
  message: 'Too many queries. Please wait a moment before trying again.',
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(queryRateLimiter);


router.post('/execute', async (req, res, next) => {
  const pool = getPostgresPool();
  let client = null;

  try {
    const { assignmentId, sql, userId } = req.body;

    
    if (!assignmentId) {
      return res.status(400).json({
        success: false,
        error: 'Assignment ID is required'
      });
    }

    if (!sql) {
      return res.status(400).json({
        success: false,
        error: 'SQL query is required'
      });
    }

    
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

   
    const validation = validateSQL(sql);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }

    const sanitizedSQL = sanitizeSQL(sql);

    client = await pool.connect();

    await client.query(`SET search_path TO ${assignment.schemaName}, public`);

   
    const startTime = Date.now();
    const result = await Promise.race([
      client.query(sanitizedSQL),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Query timeout')), 10000)
      )
    ]);
    const executionTime = Date.now() - startTime;

    
    res.json({
      success: true,
      data: {
        rows: result.rows,
        rowCount: result.rowCount,
        columns: result.fields?.map(field => ({
          name: field.name,
          dataType: field.dataTypeID
        })) || [],
        executionTime: `${executionTime}ms`
      }
    });

  } catch (error) {
    
    if (error.code === '42P01') {
      return res.status(400).json({
        success: false,
        error: 'Table does not exist. Please check the table name.'
      });
    } else if (error.code === '42703') {
      return res.status(400).json({
        success: false,
        error: 'Column does not exist. Please check the column names.'
      });
    } else if (error.code === '42601') {
      return res.status(400).json({
        success: false,
        error: 'SQL syntax error. Please check your query.'
      });
    } else if (error.message === 'Query timeout') {
      return res.status(408).json({
        success: false,
        error: 'Query execution timeout. Please optimize your query.'
      });
    }

    console.error('Query execution error:', error);
    res.status(500).json({
      success: false,
      error: 'Query execution failed. Please check your SQL syntax.'
    });
  } finally {
    if (client) {
      client.release();
    }
  }
});

export default router;

