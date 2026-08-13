import 'dotenv/config';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import mongoose from 'mongoose';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';

const hash = (pw) => bcrypt.hashSync(pw, 10);

async function run() {
  await connectDB();
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({})]);

  const admin = await User.create({
    name: 'Site Admin',
    email: 'admin@agridirect.local',
    passwordHash: hash('admin123'),
    role: 'admin',
    location: 'HQ',
  });

  const [ravi, meena] = await User.create([
    { name: 'Ravi Kumar', email: 'ravi@farm.local', passwordHash: hash('farmer123'), role: 'farmer', location: 'Nashik' },
    { name: 'Meena Devi', email: 'meena@farm.local', passwordHash: hash('farmer123'), role: 'farmer', location: 'Coimbatore' },
  ]);

  await User.create({
    name: 'Anita Consumer',
    email: 'anita@buyer.local',
    passwordHash: hash('buyer123'),
    role: 'consumer',
    location: 'Pune',
  });

  await Product.create([
    { title: 'Fresh Tomatoes', category: 'Vegetables', price: 30, unit: 'kg', stock: 120, description: 'Vine-ripened tomatoes.', farmer: ravi._id, status: 'approved' },
    { title: 'Organic Spinach', category: 'Vegetables', price: 25, unit: 'bunch', stock: 60, description: 'Pesticide-free spinach.', farmer: ravi._id, status: 'approved' },
    { title: 'Alphonso Mangoes', category: 'Fruits', price: 400, unit: 'dozen', stock: 40, description: 'Premium Alphonso.', farmer: meena._id, status: 'approved' },
    { title: 'Basmati Rice', category: 'Grains', price: 90, unit: 'kg', stock: 200, description: 'Aged long-grain basmati.', farmer: meena._id, status: 'approved' },
    { title: 'Farm Milk', category: 'Dairy', price: 55, unit: 'litre', stock: 80, description: 'Fresh cow milk.', farmer: ravi._id, status: 'pending' },
  ]);

  console.log('Seed complete.');
  console.log('Admin:    admin@agridirect.local / admin123');
  console.log('Farmer:   ravi@farm.local / farmer123');
  console.log('Consumer: anita@buyer.local / buyer123');
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
