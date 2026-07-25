const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define Question Schema
const questionSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  assignedTo: {
    type: Schema.Types.ObjectId,  // Reference to the User model
    ref: 'User',
    required: true,
  },
  platform: {
    type: String,
    enum: ['LeetCode', 'GFG', 'Codeforces', 'Other'],  // Define possible platforms
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Question', questionSchema);
