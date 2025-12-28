
import express from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();


router.post('/login', requireAuth, async (req, res) => {
  
  res.json({
    success: true,
    message: 'Login successful'
  });
});

export default router;

