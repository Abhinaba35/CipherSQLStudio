import express from 'express';
import expressRateLimit from 'express-rate-limit';
import Assignment from '../models/Assignment.js';
import { generateHint } from '../services/geminiService.js';

const router = express.Router();


const hintRateLimiter = expressRateLimit({
  windowMs: 60 * 60 * 1000, 
  max: 10,
  message: 'Too many hint requests. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(hintRateLimiter);


router.post('/', async (req, res, next) => {
  try {
    const { assignmentId, userQuery, errorMessage } = req.body;

    if (!assignmentId) {
      return res.status(400).json({
        success: false,
        error: 'Assignment ID is required'
      });
    }

    
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

   
    if (assignment.tableSchemas) {
      for (const [tableName, columns] of assignment.tableSchemas.entries()) {
        tableSchemas.push({
          tableName,
          columns: columns.map(col => `${col.columnName} (${col.dataType})`)
        });
      }
    } else if (assignment.tableNames) {
      
      assignment.tableNames.forEach(name => {
        tableSchemas.push({
          tableName: name,
          columns: ['(schema details not available)']
        });
      });
    }

   
    const hint = await generateHint({
      assignmentDescription: assignment.description,
      tableSchemas,
      userQuery: userQuery || null,
      errorMessage: errorMessage || null
    });

    res.json({
      success: true,
      data: {
        hint,
        assignmentId: assignment._id
      }
    });

  } catch (error) {
    console.error('Hint generation error:', error);
    next(error);
  }
});

export default router;


