const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: { type: Number, required: true, unique: true, min: 1 },
  name: { type: String, required: true, unique: true, trim: true },
  seats: { type: Number, required: true, min: [1, 'Seats must be at least 1'] },
});

module.exports = mongoose.model('Table', tableSchema);
