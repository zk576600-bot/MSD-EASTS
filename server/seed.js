require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');
const Table = require('./models/Table');
const Reservation = require('./models/Reservation');
const Order = require('./models/Order');

const toDateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

async function seed() {
  await connectDB();

  await Promise.all([
    Order.deleteMany({}),
    Reservation.deleteMany({}),
    MenuItem.deleteMany({}),
    Table.deleteMany({}),
    User.deleteMany({}),
  ]);

  const customerHash = await bcrypt.hash('Customer1', 10);
  const managerHash = await bcrypt.hash('Manager123', 10);

  const [customer, manager, sara] = await User.insertMany([
    { fullName: 'Ayesha Khan', email: 'customer@test.com', password: customerHash, role: 'customer' },
    { fullName: 'Tariq Mahmood', email: 'manager@test.com', password: managerHash, role: 'manager' },
    { fullName: 'Sara Malik', email: 'sara@test.com', password: customerHash, role: 'customer' },
  ]);

  const menuData = [
    {
      name: 'Chicken Biryani',
      description: 'Fragrant saffron basmati rice layered with tender spiced chicken and fried onions',
      price: 850,
      category: 'Rice & Biryani',
      extraCategories: ['Chicken'],
      image: '🍛',
      photoKey: 'chicken-biryani',
      rating: '4.9',
      isSpecial: true,
      isAvailable: true,
    },
    {
      name: 'Mutton Karahi',
      description: 'Slow-simmered Pakistani mutton karahi finished with ginger, green chilies, and cilantro',
      price: 1850,
      category: 'Beef',
      extraCategories: [],
      image: '🍲',
      photoKey: 'mutton-karahi',
      rating: '4.9',
      isSpecial: true,
      isAvailable: true,
    },
    {
      name: 'Chicken Karahi',
      description: 'Authentic wok-tossed chicken in rich tomato-garlic masala with fresh coriander',
      price: 1350,
      category: 'Chicken',
      extraCategories: [],
      image: '🥘',
      photoKey: 'chicken-karahi',
      rating: '4.8',
      isSpecial: true,
      isAvailable: true,
    },
    {
      name: 'Chapli Kabab',
      description: 'Traditional Peshawari seared beef patties with crushed coriander and pomegranate seeds',
      price: 650,
      category: 'Beef',
      extraCategories: [],
      image: '🥩',
      photoKey: 'chapli-kabab',
      rating: '4.9',
      isSpecial: true,
      isAvailable: true,
    },
    {
      name: 'Beef Seekh Kabab',
      description: 'Charcoal-grilled minced beef skewers served sizzling with charred onions and mint chutney',
      price: 950,
      category: 'Beef',
      extraCategories: [],
      image: '🍢',
      photoKey: 'beef-seekh',
      rating: '4.7',
      isSpecial: false,
      isAvailable: true,
    },
    {
      name: 'Kabuli Pulao',
      description: 'Pashtun-style aromatic basmati rice crowned with caramelized carrots, raisins, and almonds',
      price: 1250,
      category: 'Rice & Biryani',
      extraCategories: [],
      image: '🍚',
      photoKey: 'kabuli-pulao',
      rating: '4.8',
      isSpecial: false,
      isAvailable: true,
    },
    {
      name: 'Peshawari Chicken Tikka',
      description: 'Charcoal-roasted spiced chicken quarter served with tamarind chutney and naan',
      price: 780,
      category: 'Chicken',
      extraCategories: [],
      image: '🍗',
      photoKey: 'chicken-karahi',
      rating: '4.7',
      isSpecial: false,
      isAvailable: true,
    },
    {
      name: 'Chicken Malai Boti',
      description: 'Creamy yogurt and cardamom marinated chicken cubes grilled over live coals',
      price: 890,
      category: 'Chicken',
      extraCategories: [],
      image: '🍢',
      photoKey: 'beef-seekh',
      rating: '4.8',
      isSpecial: false,
      isAvailable: true,
    },
    {
      name: 'Chicken Shinwari Karahi',
      description: 'Minimal-spice Peshawari style chicken cooked in fresh tomato and green chili',
      price: 1450,
      category: 'Chicken',
      extraCategories: [],
      image: '🍲',
      photoKey: 'chicken-karahi',
      rating: '4.9',
      isSpecial: true,
      isAvailable: true,
    },
    {
      name: 'Beef Dum Biryani',
      description: 'Slow-steamed spiced beef shanks layered inside saffron basmati rice',
      price: 1100,
      category: 'Rice & Biryani',
      extraCategories: ['Beef'],
      image: '🍛',
      photoKey: 'chicken-biryani',
      rating: '4.8',
      isSpecial: false,
      isAvailable: true,
    },
    {
      name: 'Beef Nihari',
      description: 'Overnight slow-braised beef shank stew garnished with ginger and lemon',
      price: 1400,
      category: 'Beef',
      extraCategories: [],
      image: '🥘',
      photoKey: 'mutton-karahi',
      rating: '4.8',
      isSpecial: false,
      isAvailable: true,
    },
    {
      name: 'Chicken Reshmi Kabab',
      description: 'Silky minced chicken skewers infused with roasted cumin and herbs',
      price: 790,
      category: 'Chicken',
      extraCategories: [],
      image: '🍢',
      photoKey: 'beef-seekh',
      rating: '4.6',
      isSpecial: false,
      isAvailable: false,
    },
    {
      name: 'Peshawari Namkeen Rosh',
      description: 'Traditional slow-cooked salted beef ribs with whole potatoes and black pepper',
      price: 1950,
      category: 'Beef',
      extraCategories: [],
      image: '🍖',
      photoKey: 'mutton-karahi',
      rating: '4.9',
      isSpecial: false,
      isAvailable: true,
    },
    {
      name: 'Chicken Pulao',
      description: 'Aromatic chicken stock basmati rice served with chilled raita',
      price: 750,
      category: 'Rice & Biryani',
      extraCategories: ['Chicken'],
      image: '🍚',
      photoKey: 'kabuli-pulao',
      rating: '4.6',
      isSpecial: false,
      isAvailable: true,
    },
    {
      name: 'Mutton Dum Pukht',
      description: 'Clay-pot sealed mutton slow-cooked in its own juices with whole spices',
      price: 2100,
      category: 'Beef',
      extraCategories: [],
      image: '🍲',
      photoKey: 'mutton-karahi',
      rating: '4.9',
      isSpecial: true,
      isAvailable: false,
    },
    {
      name: 'Zeera Basmati Rice',
      description: 'Steamed aged basmati rice tempered with toasted cumin seeds and ghee',
      price: 420,
      category: 'Rice & Biryani',
      extraCategories: [],
      image: '🍚',
      photoKey: 'kabuli-pulao',
      rating: '4.5',
      isSpecial: false,
      isAvailable: true,
    },
  ];

  await MenuItem.insertMany(menuData);

  const tables = await Table.insertMany([
    { tableNumber: 1, name: 'T1', seats: 2 },
    { tableNumber: 2, name: 'T2', seats: 2 },
    { tableNumber: 3, name: 'T3', seats: 4 },
    { tableNumber: 4, name: 'T4', seats: 4 },
    { tableNumber: 5, name: 'T5', seats: 4 },
    { tableNumber: 6, name: 'T6', seats: 6 },
    { tableNumber: 7, name: 'T7', seats: 8 },
    { tableNumber: 8, name: 'T8', seats: 12 },
  ]);

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = toDateKey(tomorrowDate);
  const t8 = tables.find((t) => t.tableNumber === 8);

  await Reservation.insertMany([
    {
      user: sara._id,
      customerName: 'Sara Malik',
      phone: '0300-1234567',
      date: tomorrow,
      timeSlot: '19:00',
      partySize: 10,
      table: t8._id,
      tableName: t8.name,
      status: 'Accepted',
    },
    {
      user: sara._id,
      customerName: 'Hamza Ali',
      phone: '0321-7654321',
      date: tomorrow,
      timeSlot: '20:00',
      partySize: 12,
      table: t8._id,
      tableName: t8.name,
      status: 'Pending',
    },
  ]);

  console.log(
    `Seeded: ${3} users (${customer.email}, ${manager.email}), ${menuData.length} menu items, ${tables.length} tables, 2 reservations.`
  );
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
