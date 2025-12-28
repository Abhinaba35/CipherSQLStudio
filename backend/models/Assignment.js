import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  
  schemaName: {
    type: String,
    required: true,
    unique: true
  },
  
  tableNames: {
    type: [String],
    required: true
  },
  
  tableSchemas: {
    type: Map,
    of: [{
      columnName: String,
      dataType: String
    }]
  },
 
  expectedOutput: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
 
  tags: {
    type: [String],
    default: []
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});


assignmentSchema.pre('save', function() {
  this.updatedAt = Date.now();
});

export default mongoose.model('Assignment', assignmentSchema);


