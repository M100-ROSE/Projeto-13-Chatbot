const mongoose = require('mongoose');

const intentSchema = new mongoose.Schema({
  intent: String,
  description: String,
  examples: [String],
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Intent', intentSchema);
