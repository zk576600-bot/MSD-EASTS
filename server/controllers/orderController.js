const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const Table = require('../models/Table');

const PROMO_CODES = { WELCOME10: 10, FEAST20: 20 };
const SERVICE_RATE = 0.05;
const TAX_RATE = 0.15;
const FLOW = ['Pending', 'Preparing', 'Ready', 'Served'];

const formatOrder = (doc) => ({
  id: doc._id,
  _id: doc._id,
  orderCode: doc.orderCode,
  userId: doc.user,
  customerName: doc.customerName,
  items: doc.items,
  subtotal: doc.subtotal,
  discount: doc.discount,
  serviceCharge: doc.serviceCharge,
  tax: doc.tax,
  total: doc.total,
  promoCode: doc.promoCode,
  type: doc.type,
  tableId: doc.table,
  tableName: doc.tableName,
  pickupTime: doc.pickupTime,
  status: doc.status,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

exports.placeOrder = async (req, res, next) => {
  try {
    const { items, type, tableId, pickupTime, promoCode } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }
    if (!['dine-in', 'takeaway'].includes(type)) {
      return res.status(400).json({ message: 'Order type must be dine-in or takeaway' });
    }

    let tableDoc = null;
    if (type === 'dine-in') {
      if (!tableId || !mongoose.isValidObjectId(tableId)) {
        return res.status(400).json({ message: 'A valid tableId is required for dine-in orders' });
      }
      tableDoc = await Table.findById(tableId);
      if (!tableDoc) {
        return res.status(404).json({ message: 'Selected table not found' });
      }
    } else if (!pickupTime) {
      return res.status(400).json({ message: 'Pickup time is required for takeaway orders' });
    }

    const menuIds = items.map((i) => i.menuItemId || i.id || i._id);
    if (menuIds.some((id) => !mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: 'Invalid menu item id in order' });
    }

    const dbItems = await MenuItem.find({ _id: { $in: menuIds } });
    const dbMap = new Map(dbItems.map((d) => [String(d._id), d]));

    const normalizedItems = [];
    for (const entry of items) {
      const id = String(entry.menuItemId || entry.id || entry._id);
      const dbItem = dbMap.get(id);
      if (!dbItem) {
        return res.status(404).json({ message: `Menu item ${id} not found` });
      }
      if (!dbItem.isAvailable) {
        return res.status(400).json({ message: `${dbItem.name} is currently unavailable` });
      }
      const qty = Number(entry.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: `Invalid quantity for ${dbItem.name}` });
      }
      normalizedItems.push({
        menuItem: dbItem._id,
        name: dbItem.name,
        price: dbItem.price,
        image: dbItem.image,
        photoKey: dbItem.photoKey || '',
        quantity: qty,
        note: entry.note ? String(entry.note).trim() : '',
      });
    }

    // Never trust the total sent by the client: recompute subtotal, discount, service charge,
    // tax, and grand total strictly from authoritative database prices so clients cannot tamper with amounts.
    const subtotal = normalizedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const cleanPromo = promoCode ? String(promoCode).trim().toUpperCase() : null;
    const discountPercent = cleanPromo && PROMO_CODES[cleanPromo] ? PROMO_CODES[cleanPromo] : 0;
    const discount = Math.round((subtotal * discountPercent) / 100);
    const discounted = subtotal - discount;
    const serviceCharge = Math.round(discounted * SERVICE_RATE);
    const tax = Math.round(discounted * TAX_RATE);
    const total = discounted + serviceCharge + tax;

    const order = await Order.create({
      orderCode: `ORD-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 90)}`,
      user: req.user._id,
      customerName: req.user.fullName,
      items: normalizedItems,
      subtotal,
      discount,
      serviceCharge,
      tax,
      total,
      promoCode: discountPercent > 0 ? cleanPromo : null,
      type,
      table: tableDoc ? tableDoc._id : null,
      tableName: tableDoc ? tableDoc.name : null,
      pickupTime: type === 'takeaway' ? String(pickupTime) : null,
      status: 'Pending',
    });

    return res.status(201).json(formatOrder(order));
  } catch (err) {
    next(err);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json(orders.map(formatOrder));
  } catch (err) {
    next(err);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    return res.status(200).json(orders.map(formatOrder));
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid order id' });
    }
    const allowed = [...FLOW, 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(', ')}` });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (status === 'Cancelled') {
      const isOwner = String(order.user) === String(req.user._id);
      if (req.user.role !== 'manager' && !isOwner) {
        return res.status(403).json({ message: 'Forbidden: cannot cancel another customer order' });
      }
      if (order.status !== 'Pending') {
        return res.status(400).json({ message: 'Order can only be cancelled while Pending' });
      }
    } else {
      if (req.user.role !== 'manager') {
        return res.status(403).json({ message: 'Forbidden: only managers can advance order status' });
      }
      if (order.status === 'Cancelled') {
        return res.status(400).json({ message: 'Cancelled orders cannot change status' });
      }
      const curIdx = FLOW.indexOf(order.status);
      const nextIdx = FLOW.indexOf(status);
      if (nextIdx <= curIdx) {
        return res.status(400).json({
          message: `Status can only move forward (currently ${order.status})`,
        });
      }
    }

    order.status = status;
    await order.save();
    return res.status(200).json(formatOrder(order));
  } catch (err) {
    next(err);
  }
};
