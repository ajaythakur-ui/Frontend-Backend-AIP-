const Event = require('../models/Event');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
exports.getEvents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const startIndex = (page - 1) * limit;

    // Build query
    let query = { status: 'published' };

    // Search functionality
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { artist: { $regex: req.query.search, $options: 'i' } },
        { category: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Filters
    if (req.query.category) query.category = req.query.category;
    if (req.query.city) query['venue.city'] = { $regex: req.query.city, $options: 'i' };
    if (req.query.date) {
      const startDate = new Date(req.query.date);
      const endDate = new Date(req.query.date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }
    if (req.query.minPrice) query.price = { ...query.price, $gte: parseFloat(req.query.minPrice) };
    if (req.query.maxPrice) query.price = { ...query.price, $lte: parseFloat(req.query.maxPrice) };
    if (req.query.featured === 'true') query.featured = true;

    // Sorting
    let sortOptions = { date: 1 }; // Default: earliest first
    if (req.query.sort === 'date_desc') sortOptions = { date: -1 };
    if (req.query.sort === 'price_asc') sortOptions = { price: 1 };
    if (req.query.sort === 'price_desc') sortOptions = { price: -1 };
    if (req.query.sort === 'popularity') sortOptions = { views: -1 };

    // Execute query
    const events = await Event.find(query)
      .sort(sortOptions)
      .limit(limit)
      .skip(startIndex)
      .populate('createdBy', 'name');

    // Get total count for pagination
    const total = await Event.countDocuments(query);

    // Pagination info
    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalEvents: total,
      hasNext: page * limit < total,
      hasPrev: page > 1
    };

    res.status(200).json({
      success: true,
      count: events.length,
      pagination,
      events
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      error: 'Failed to fetch events',
      message: 'Something went wrong while fetching events'
    });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name')
      .populate('ratings.user', 'name');

    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
        message: 'The requested event does not exist'
      });
    }

    // Increment view count
    if (req.user) {
      event.views += 1;
      await event.save();
    }

    res.status(200).json({
      success: true,
      event
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      error: 'Failed to fetch event',
      message: 'Something went wrong while fetching the event'
    });
  }
};

// @desc    Get featured events
// @route   GET /api/events/featured
// @access  Public
exports.getFeaturedEvents = async (req, res) => {
  try {
    const events = await Event.findFeatured(6);

    res.status(200).json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    console.error('Get featured events error:', error);
    res.status(500).json({
      error: 'Failed to fetch featured events',
      message: 'Something went wrong while fetching featured events'
    });
  }
};

// @desc    Get event categories
// @route   GET /api/events/categories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const categories = await Event.distinct('category', { status: 'published' });

    res.status(200).json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      error: 'Failed to fetch categories',
      message: 'Something went wrong while fetching categories'
    });
  }
};

// @desc    Create new event
// @route   POST /api/events
// @access  Private/Admin
exports.createEvent = async (req, res) => {
  try {
    // Add user to req.body
    req.body.createdBy = req.user._id;

    const event = await Event.create(req.body);

    res.status(201).json({
      success: true,
      event
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      error: 'Failed to create event',
      message: 'Something went wrong while creating the event'
    });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private/Admin
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
        message: 'The requested event does not exist'
      });
    }

    res.status(200).json({
      success: true,
      event
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      error: 'Failed to update event',
      message: 'Something went wrong while updating the event'
    });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private/Admin
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
        message: 'The requested event does not exist'
      });
    }

    await event.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      error: 'Failed to delete event',
      message: 'Something went wrong while deleting the event'
    });
  }
};

// @desc    Like/Unlike event
// @route   POST /api/events/:id/like
// @access  Private
exports.likeEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
        message: 'The requested event does not exist'
      });
    }

    // Toggle like (simplified - in real app you'd track user likes)
    event.likes += 1;
    await event.save();

    res.status(200).json({
      success: true,
      likes: event.likes
    });
  } catch (error) {
    console.error('Like event error:', error);
    res.status(500).json({
      error: 'Failed to like event',
      message: 'Something went wrong while liking the event'
    });
  }
};

// @desc    Rate event
// @route   POST /api/events/:id/rate
// @access  Private
exports.rateEvent = async (req, res) => {
  try {
    const { rating, review } = req.body;

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        error: 'Event not found',
        message: 'The requested event does not exist'
      });
    }

    // Check if user already rated
    const existingRating = event.ratings.find(r => r.user.toString() === req.user._id.toString());

    if (existingRating) {
      existingRating.rating = rating;
      existingRating.review = review;
    } else {
      event.ratings.push({
        user: req.user._id,
        rating,
        review
      });
    }

    // Calculate average rating
    const totalRating = event.ratings.reduce((sum, r) => sum + r.rating, 0);
    event.averageRating = totalRating / event.ratings.length;

    await event.save();

    res.status(200).json({
      success: true,
      averageRating: event.averageRating,
      totalRatings: event.ratings.length
    });
  } catch (error) {
    console.error('Rate event error:', error);
    res.status(500).json({
      error: 'Failed to rate event',
      message: 'Something went wrong while rating the event'
    });
  }
};

// @desc    Get all events (admin)
// @route   GET /api/events/admin/all
// @access  Private/Admin
exports.getAllEventsAdmin = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const startIndex = (page - 1) * limit;

    const events = await Event.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(startIndex)
      .populate('createdBy', 'name email');

    const total = await Event.countDocuments();

    const pagination = {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalEvents: total,
      hasNext: page * limit < total,
      hasPrev: page > 1
    };

    res.status(200).json({
      success: true,
      count: events.length,
      pagination,
      events
    });
  } catch (error) {
    console.error('Get all events admin error:', error);
    res.status(500).json({
      error: 'Failed to fetch events',
      message: 'Something went wrong while fetching events'
    });
  }
};