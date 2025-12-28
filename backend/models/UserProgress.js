
import mongoose from 'mongoose';

const userProgressSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started'
  },
  
  attemptCount: {
    type: Number,
    default: 0
  },
  
  firstAttemptAt: {
    type: Date,
    default: null
  },
  
  lastAttemptAt: {
    type: Date,
    default: null
  },
 
  completedAt: {
    type: Date,
    default: null
  },
 
  hintsRequested: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

userProgressSchema.index({ userId: 1, assignmentId: 1 }, { unique: true });

export default mongoose.model('UserProgress', userProgressSchema);


