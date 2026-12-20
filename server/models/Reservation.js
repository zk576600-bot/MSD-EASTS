const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customerName: { type: String, required: [true, 'Customer name is required'], trim: true },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^03\d{2}-\d{7}$/, 'Phone must match format 03XX-XXXXXXX'],
    },
    date: { type: String, required: [true, 'Date is required'] },
    timeSlot: { type: String, required: [true, 'Time slot is required'] },
    partySize: { type: Number, required: true, min: [1, 'Minimum 1 guest'], max: [12, 'Maximum 12 guests'] },
    table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
    tableName: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Declined', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reservation', reservationSchema);
