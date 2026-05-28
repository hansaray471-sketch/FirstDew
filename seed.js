require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI, { family: 4 });
  console.log('Connected to MongoDB');

  const existing = await User.findOne({ email: 'owner@firstdew.com' });
  if (existing) {
    console.log('Owner account already exists. Email: owner@firstdew.com');
    process.exit(0);
  }

  await User.create({
    name: 'Owner',
    email: 'owner@firstdew.com',
    password: 'firstdew@123',
    role: 'owner',
    businessName: 'FirstDew Garments',
  });

  console.log('✓ Owner account created');
  console.log('  Email   : owner@firstdew.com');
  console.log('  Password: firstdew@123');
  console.log('  (Change this password after first login)');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
