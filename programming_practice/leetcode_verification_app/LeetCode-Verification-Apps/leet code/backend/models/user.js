const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define User Schema
const userSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,  // Ensure each user has a unique username
  },
  email: {
    type: String,
    required: true,
    unique: true,  // Ensure each user has a unique email
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'], // Simple email validation
  },
  linkedProfiles: {
    leetcode: {
      type: String,
      default: '', // Optional, empty by default
    },
    gfg: {
      type: String,
      default: '',
    },
    codeforces: {
      type: String,
      default: '',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
