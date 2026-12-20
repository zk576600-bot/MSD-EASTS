const mongoose = require('mongoose');
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');

const PHONE_RE = /^03\d{2}-\d{7}$/;
const ACTIVE_STATUSES = ['Pending', 'Accepted'];
const VALID_SLOTS = Array.from({ length: 11 }, (_, i) => `${String(12 + i).padStart(2, '0')}:00`);

const todayDateKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const slotToDate = (dateStr, timeStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm || 0, 0, 0);
};

const formatReservation = (doc) => ({
  id: doc._id,
  _id: doc._id,
  userId: doc.user,
  customerName: doc.customerName,
  phone: doc.phone,
  date: doc.date,
  timeSlot: doc.timeSlot,
  partySize: doc.partySize,
  tableId: doc.table,
  tableName: doc.tableName,
  status: doc.status,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

exports.getTables = async (req, res, next) => {
  try {
    const tables = await Table.find({}).sort({ tableNumber: 1 });
    return res.status(200).json(
      tables.map((t) => ({
        id: t._id,
        _id: t._id,
        tableNumber: t.tableNumber,
        name: t.name,
        seats: t.seats,
      }))
    );
  } catch (err) {
    next(err);
  }
};

exports.getBookedSlots = async (req, res, next) => {
  try {
    const filter = { status: { $in: ACTIVE_STATUSES } };
    if (req.query.date) filter.date = req.query.date;
    const bookings = await Reservation.find(filter).select('table date timeSlot status');
    return res.status(200).json(
      bookings.map((b) => ({
        tableId: b.table,
        date: b.date,
        timeSlot: b.timeSlot,
        status: b.status,
      }))
    );
  } catch (err) {
    next(err);
  }
};

exports.createReservation = async (req, res, next) => {
  try {
    const { customerName, phone, date, timeSlot, partySize, tableId } = req.body;
    const cleanName = (customerName || req.user.fullName || '').trim();
    if (!cleanName) {
      return res.status(400).json({ message: 'Customer name is required' });
    }
    if (!PHONE_RE.test(phone || '')) {
      return res.status(400).json({ message: 'Phone must match format 03XX-XXXXXXX' });
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < todayDateKey()) {
      return res.status(400).json({ message: 'Reservation date cannot be in the past' });
    }
    if (!timeSlot || !VALID_SLOTS.includes(timeSlot)) {
      return res.status(400).json({ message: 'Time slot must be an hourly slot between 12:00 and 22:00' });
    }
    if (slotToDate(date, timeSlot).getTime() - Date.now() < 60 * 60 * 1000) {
      return res.status(400).json({ message: 'Reservations must be booked at least one hour in advance' });
    }
    const size = Number(partySize);
    if (!Number.isInteger(size) || size < 1 || size > 12) {
      return res.status(400).json({ message: 'Party size must be between 1 and 12' });
    }
    if (!tableId || !mongoose.isValidObjectId(tableId)) {
      return res.status(400).json({ message: 'Valid tableId is required' });
    }

    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }
    if (table.seats < size) {
      return res.status(400).json({
        message: `Table ${table.name} only has ${table.seats} seats (need ${size})`,
      });
    }

    const conflict = await Reservation.findOne({
      table: table._id,
      date,
      timeSlot,
      status: { $in: ACTIVE_STATUSES },
    });
    if (conflict) {
      return res.status(409).json({
        message: `Table ${table.name} is already booked on ${date} at ${timeSlot}`,
      });
    }

    const created = await Reservation.create({
      user: req.user._id,
      customerName: cleanName,
      phone,
      date,
      timeSlot,
      partySize: size,
      table: table._id,
      tableName: table.name,
      status: 'Pending',
    });

    return res.status(201).json(formatReservation(created));
  } catch (err) {
    next(err);
  }
};

exports.getMyReservations = async (req, res, next) => {
  try {
    const list = await Reservation.find({ user: req.user._id }).sort({ date: 1, timeSlot: 1 });
    return res.status(200).json(list.map(formatReservation));
  } catch (err) {
    next(err);
  }
};

exports.getAllReservations = async (req, res, next) => {
  try {
    const list = await Reservation.find({}).sort({ createdAt: -1 });
    return res.status(200).json(list.map(formatReservation));
  } catch (err) {
    next(err);
  }
};

exports.updateReservationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid reservation id' });
    }
    if (!['Accepted', 'Declined', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Accepted, Declined, or Cancelled' });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    if (status === 'Cancelled') {
      const isOwner = String(reservation.user) === String(req.user._id);
      if (req.user.role !== 'manager' && !isOwner) {
        return res.status(403).json({ message: 'Forbidden: cannot cancel another user reservation' });
      }
      if (!ACTIVE_STATUSES.includes(reservation.status)) {
        return res.status(400).json({ message: 'Only Pending or Accepted reservations can be cancelled' });
      }
    } else {
      if (req.user.role !== 'manager') {
        return res.status(403).json({ message: 'Forbidden: only managers can accept or decline reservations' });
      }
      if (reservation.status !== 'Pending') {
        return res.status(400).json({ message: 'Only Pending reservations can be accepted or declined' });
      }
    }

    reservation.status = status;
    await reservation.save();
    return res.status(200).json(formatReservation(reservation));
  } catch (err) {
    next(err);
  }
};
