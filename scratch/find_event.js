const mongoose = require('mongoose');
const Event = require('../models/Event');
require('dotenv').config({ path: '../.env' });

const findEvent = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-booking');
    const event = await Event.findOne({ status: 'published' });
    if (event) {
      console.log('EVENT_ID:' + event._id);
    } else {
      console.log('No events found');
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

findEvent();
