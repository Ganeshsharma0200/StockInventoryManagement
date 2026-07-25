const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define Submission Schema
const submissionSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,  // Reference to User model
    ref: 'User',
    required: true
  },
  question: {
    type: Schema.Types.ObjectId,  // Reference to Question model
    ref: 'Question',
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected'],  // You can set status options here
    default: 'Pending'
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Submission', submissionSchema);
