const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const User = require('../models/User');
require('dotenv').config({ path: '../.env' });

const verifyBooking = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event-booking');
    const booking = await Booking.findOne().sort({ createdAt: -1 }).populate('event').populate('user');
    if (booking) {
      console.log('--- BOOKING VERIFICATION ---');
      console.log('Reference:', booking.bookingReference);
      console.log('User:', booking.user.name);
      console.log('Email:', booking.user.email);
      console.log('Event:', booking.event.title);
      console.log('Status:', booking.status);
      console.log('Total:', booking.totalAmount);
    } else {
      console.log('No bookings found');
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

verifyBooking();
