const Booking = require('../models/Booking');
const Event = require('../models/Event');
const sendEmail = require('../utils/emailService');

// @desc    Get user bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getUserBookings = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;

    const bookings = await Booking.find({ user: req.user._id })
      .sort({ bookingDate: -1 })
      .limit(limit)
      .skip(startIndex)
      .populate('event', 'title date venue artist images')
      .populate('user', 'name email');

    const total = await Booking.countDocuments({ user: req.user._id });

    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalBookings: total,
      hasNext: page * limit < total,
      hasPrev: page > 1
    };

    res.status(200).json({
      success: true,
      count: bookings.length,
      pagination,
      bookings
    });
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({
      error: 'Failed to fetch bookings',
      message: 'Something went wrong while fetching your bookings'
    });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('event')
      .populate('user', 'name email')
      .populate('checkedInBy', 'name');

    if (!booking) {
      return res.status(404).json({
        error: 'Booking not found',
        message: 'The requested booking does not exist'
      });
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      error: 'Failed to fetch booking',
      message: 'Something went wrong while fetching the booking'
    });
  }
};

// @desc    Create booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const { eventId, tickets, paymentMethod, attendeeDetails, billingAddress, shippingAddress, discountCode } = req.body;

    // Check if event exists and is available
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
        message: 'The requested event does not exist'
      });
    }

    if (event.status !== 'published') {
      return res.status(400).json({
        error: 'Event not available',
        message: 'This event is not available for booking'
      });
    }

    if (event.date < new Date()) {
      return res.status(400).json({
        error: 'Event has passed',
        message: 'This event has already occurred'
      });
    }

    // Calculate total tickets requested
    const totalTicketsRequested = tickets.reduce((sum, ticket) => sum + ticket.quantity, 0);

    if (totalTicketsRequested > event.availableTickets) {
      return res.status(400).json({
        error: 'Insufficient tickets',
        message: `Only ${event.availableTickets} tickets are available`
      });
    }

    // Calculate total amount
    let totalAmount = 0;
    const ticketDetails = tickets.map(ticket => {
      const ticketType = event.ticketTypes?.find(t => t.name === ticket.type) || { price: event.price };
      const price = ticketType.price || event.price;
      totalAmount += price * ticket.quantity;

      return {
        type: ticket.type || 'General',
        quantity: ticket.quantity,
        price: price
      };
    });

    // Apply discount if valid
    let discountAmount = 0;
    if (discountCode) {
      // Simplified discount logic - in real app you'd have discount codes
      if (discountCode === 'SAVE10') {
        discountAmount = totalAmount * 0.1;
      }
    }

    // Calculate final amount
    const serviceFee = (totalAmount - discountAmount) * 0.05; // 5% service fee
    const taxAmount = (totalAmount - discountAmount + serviceFee) * 0.0825; // 8.25% tax
    const finalAmount = totalAmount - discountAmount + serviceFee + taxAmount;

    // Create booking
    const booking = await Booking.create({
      user: req.user._id,
      event: eventId,
      tickets: ticketDetails,
      totalAmount: finalAmount,
      paymentMethod,
      attendeeDetails: attendeeDetails || [],
      billingAddress,
      shippingAddress,
      discountCode,
      discountAmount,
      serviceFee,
      taxAmount
    });

    // Update event ticket count
    event.availableTickets -= totalTicketsRequested;
    event.soldTickets += totalTicketsRequested;
    await event.save();

    // Send confirmation email
    try {
      const { sendBookingConfirmationEmail } = require('../utils/emailService');
      await sendBookingConfirmationEmail(booking, event, req.user);
    } catch (emailError) {
      console.log('Email sending failed:', emailError);
    }

    res.status(201).json({
      success: true,
      booking: {
        ...booking.toObject(),
        event: {
          title: event.title,
          date: event.date,
          venue: event.venue,
          artist: event.artist
        }
      }
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      error: 'Booking failed',
      message: 'Something went wrong while creating your booking'
    });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('event');

    if (!booking) {
      return res.status(404).json({
        error: 'Booking not found',
        message: 'The requested booking does not exist'
      });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        error: 'Cannot cancel booking',
        message: 'Only confirmed bookings can be cancelled'
      });
    }

    // Check if event is in the future (allow cancellation up to 24 hours before)
    const eventDate = new Date(booking.event.date);
    const now = new Date();
    const hoursUntilEvent = (eventDate - now) / (1000 * 60 * 60);

    if (hoursUntilEvent < 24) {
      return res.status(400).json({
        error: 'Cannot cancel booking',
        message: 'Bookings cannot be cancelled less than 24 hours before the event'
      });
    }

    // Cancel booking
    await booking.cancel();

    // Return tickets to event
    const totalTickets = booking.totalTickets;
    booking.event.availableTickets += totalTickets;
    booking.event.soldTickets -= totalTickets;
    await booking.event.save();

    // Send cancellation email
    try {
      const { sendBookingCancellationEmail } = require('../utils/emailService');
      await sendBookingCancellationEmail(booking, booking.event, req.user);
    } catch (emailError) {
      console.log('Email sending failed:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      refundAmount: booking.totalAmount
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      error: 'Cancellation failed',
      message: 'Something went wrong while cancelling your booking'
    });
  }
};

// @desc    Get all bookings (admin)
// @route   GET /api/bookings/admin/all
// @access  Private/Admin
exports.getAllBookings = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const startIndex = (page - 1) * limit;

    let query = {};

    // Filters
    if (req.query.status) query.status = req.query.status;
    if (req.query.event) query.event = req.query.event;
    if (req.query.user) query.user = req.query.user;
    if (req.query.dateFrom || req.query.dateTo) {
      query.bookingDate = {};
      if (req.query.dateFrom) query.bookingDate.$gte = new Date(req.query.dateFrom);
      if (req.query.dateTo) query.bookingDate.$lte = new Date(req.query.dateTo);
    }

    const bookings = await Booking.find(query)
      .sort({ bookingDate: -1 })
      .limit(limit)
      .skip(startIndex)
      .populate('event', 'title date venue')
      .populate('user', 'name email');

    const total = await Booking.countDocuments(query);

    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalBookings: total,
      hasNext: page * limit < total,
      hasPrev: page > 1
    };

    res.status(200).json({
      success: true,
      count: bookings.length,
      pagination,
      bookings
    });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({
      error: 'Failed to fetch bookings',
      message: 'Something went wrong while fetching bookings'
    });
  }
};

// @desc    Update booking status (admin)
// @route   PUT /api/bookings/:id/status
// @access  Private/Admin
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const booking = await Booking.findById(req.params.id).populate('event user');

    if (!booking) {
      return res.status(404).json({
        error: 'Booking not found',
        message: 'The requested booking does not exist'
      });
    }

    booking.status = status;
    if (notes) booking.notes = notes;

    await booking.save();

    // Send status update email
    try {
      const { sendBookingStatusUpdateEmail } = require('../utils/emailService');
      await sendBookingStatusUpdateEmail(booking, booking.event, booking.user, status, notes);
    } catch (emailError) {
      console.log('Email sending failed:', emailError);
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({
      error: 'Status update failed',
      message: 'Something went wrong while updating the booking status'
    });
  }
};

// @desc    Process refund (admin)
// @route   PUT /api/bookings/:id/refund
// @access  Private/Admin
exports.refundBooking = async (req, res) => {
  try {
    const { amount, reason } = req.body;

    const booking = await Booking.findById(req.params.id).populate('event user');

    if (!booking) {
      return res.status(404).json({
        error: 'Booking not found',
        message: 'The requested booking does not exist'
      });
    }

    if (booking.status !== 'cancelled') {
      return res.status(400).json({
        error: 'Invalid booking status',
        message: 'Only cancelled bookings can be refunded'
      });
    }

    await booking.refund(amount, reason);

    // Send refund confirmation email
    try {
      const { sendRefundConfirmationEmail } = require('../utils/emailService');
      await sendRefundConfirmationEmail(booking, booking.event, booking.user, amount, reason);
    } catch (emailError) {
      console.log('Email sending failed:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Refund processed successfully',
      refundAmount: amount
    });
  } catch (error) {
    console.error('Refund booking error:', error);
    res.status(500).json({
      error: 'Refund failed',
      message: 'Something went wrong while processing the refund'
    });
  }
};

// @desc    Check in booking (admin)
// @route   GET /api/bookings/:id/check-in
// @access  Private/Admin
exports.checkInBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('event user');

    if (!booking) {
      return res.status(404).json({
        error: 'Booking not found',
        message: 'The requested booking does not exist'
      });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        error: 'Invalid booking status',
        message: 'Only confirmed bookings can be checked in'
      });
    }

    if (booking.checkInStatus === 'checked_in') {
      return res.status(400).json({
        error: 'Already checked in',
        message: 'This booking has already been checked in'
      });
    }

    booking.checkInStatus = 'checked_in';
    booking.checkInTime = new Date();
    booking.checkedInBy = req.user._id;

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking checked in successfully',
      checkInTime: booking.checkInTime
    });
  } catch (error) {
    console.error('Check in booking error:', error);
    res.status(500).json({
      error: 'Check-in failed',
      message: 'Something went wrong while checking in the booking'
    });
  }
};

// @desc    Delete booking (admin only)
// @route   DELETE /api/bookings/:id
// @access  Private/Admin
exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        error: 'Booking not found',
        message: 'The requested booking does not exist'
      });
    }

    // If booking was confirmed, update event available tickets
    if (booking.status === 'confirmed') {
      await Event.findByIdAndUpdate(booking.event, {
        $inc: { availableTickets: booking.numberOfTickets }
      });
    }

    await Booking.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Booking deleted successfully'
    });
  } catch (error) {
    console.error('Delete booking error:', error);
    res.status(500).json({
      error: 'Booking deletion failed',
      message: 'Something went wrong while deleting the booking'
    });
  }
};