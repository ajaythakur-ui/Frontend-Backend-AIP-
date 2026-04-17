const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Event = require('../models/Event');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '../.env') });

const events = require('../seedData');

const seedData = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Create or find a seed user
    let user = await User.findOne({ email: 'admin@eventbooking.com' });
    if (!user) {
      user = await User.create({
        name: 'Admin User',
        email: 'admin@eventbooking.com',
        password: 'adminpassword',
        role: 'admin'
      });
      console.log('Created admin user for seeding');
    }

    await Event.deleteMany({});
    console.log('Cleared existing events');

    // Add createdBy to all events
    const eventsWithUser = events.map(event => ({
      ...event,
      createdBy: user._id
    }));

    const createdEvents = await Event.insertMany(eventsWithUser);
    console.log(`Seeded ${createdEvents.length} events successfully`);

    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
};

seedData();