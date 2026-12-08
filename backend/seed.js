const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

const initialHubs = [
  {
    name: 'Mumbai Central Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Delhi North Hub',
    city: 'Delhi',
    pincode: '110001',
    isOperational: true,
  },
  {
    name: 'Bengaluru South Hub',
    city: 'Bengaluru',
    pincode: '560001',
    isOperational: false,
  },
];

async function seed() {
  await connectDB();

  for (const hub of initialHubs) {
    await Hub.updateOne(
      { name: hub.name, city: hub.city },
      { $set: hub },
      { upsert: true, runValidators: true }
    );
  }

  const password = await bcrypt.hash('agent123', 12);
  await Customer.findOneAndUpdate(
    { email: 'agent@swiftparcel.in' },
    {
      $set: {
        name: 'SwiftParcel Delivery Agent',
        email: 'agent@swiftparcel.in',
        password,
        role: 'agent',
      },
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );

  console.log('Seeded hubs and default delivery agent');
}

seed()
  .catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
