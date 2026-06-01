const Tour = require('../models/tourModel');
const User = require('../models/userModel');
const Booking = require('../models/bookingModel');
const Review = require('../models/reviewModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// ========================
// VIEW ROUTES (Pug Rendering)
// ========================
exports.renderAdminDashboard = catchAsync(async (req, res, next) => {
  // Get statistics
  const totalTours = await Tour.countDocuments();
  const totalUsers = await User.countDocuments({ role: 'user' });
  const totalBookings = await Booking.countDocuments();
  const totalReviews = await Review.countDocuments();

  // Get revenue
  const bookingStats = await Booking.aggregate([
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$price' },
        averagePrice: { $avg: '$price' },
      },
    },
  ]);

  // Get top tours
  const topTours = await Tour.find()
    .sort({ ratingsAverage: -1 })
    .limit(5);

  // Get recent bookings
  const recentBookings = await Booking.find()
    .populate('user', 'username email photo')
    .populate('tour', 'name price')
    .sort({ createdAt: -1 })
    .limit(10);

  // Get recent reviews
  const recentReviews = await Review.find()
    .sort({ createdAt: -1 })
    .limit(6);

  // Get active users
  const activeUsers = await User.find({ role: 'user' })
    .sort({ _id: -1 })
    .limit(8);

  // Get tours by difficulty
  const toursByDifficulty = await Tour.aggregate([
    {
      $group: {
        _id: '$difficulty',
        count: { $sum: 1 },
      },
    },
  ]);

  const stats = {
    totalTours,
    totalUsers,
    totalBookings,
    totalReviews,
    totalRevenue: bookingStats[0]?.totalRevenue || 0,
    averageBookingPrice: bookingStats[0]?.averagePrice || 0,
    topTours,
    recentBookings,
    recentReviews,
    activeUsers,
    toursByDifficulty,
  };

  res.status(200).render('admin/dashboard', {
    title: 'Admin Dashboard',
    stats,
    recentBookings,
    recentReviews,
  });
});

exports.renderToursManagement = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 10, search = '', sort = '-createdAt' } = req.query;
  
  // Build search query
  const query = search ? {
    $or: [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ]
  } : {};

  const skip = (page - 1) * limit;
  const tours = await Tour.find(query)
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Tour.countDocuments(query);
  const pages = Math.ceil(total / limit);

  res.status(200).render('admin/tours', {
    title: 'Manage Tours',
    tours,
    page: parseInt(page),
    pages,
    total,
    search,
  });
});

exports.renderEditTourPage = catchAsync(async (req, res, next) => {
  const tour = await Tour.findById(req.params.id);

  if (!tour) {
    return next(new AppError('Tour not found', 404));
  }

  res.status(200).render('admin/editTour', {
    title: `Edit Tour - ${tour.name}`,
    tour,
  });
});

exports.renderCreateTourPage = (req, res) => {
  res.status(200).render('admin/createTour', {
    title: 'Create New Tour',
  });
};

exports.renderUsersManagement = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 10, search = '' } = req.query;

  // Build query
  let query = { role: 'user' };
  if (search) {
    query.$or = [
      { username: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const users = await User.find(query)
    .select('-password')
    .skip(skip)
    .limit(parseInt(limit));

  const total = await User.countDocuments(query);
  const pages = Math.ceil(total / limit);

  res.status(200).render('admin/users', {
    title: 'Manage Users',
    users,
    page: parseInt(page),
    pages,
    total,
    search,
  });
});

exports.renderUserDetails = catchAsync(async (req, res, next) => {
  const [user, bookings, reviews] = await Promise.all([
    User.findById(req.params.id).select('-password'),
    Booking.find({ user: req.params.id })
      .populate('tour', 'name price')
      .sort({ createdAt: -1 })
      .limit(8),
    Review.find({ author: req.params.id })
      .populate('tour', 'name')
      .sort({ createdAt: -1 })
      .limit(8),
  ]);

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).render('admin/userDetail', {
    title: `User Details - ${user.username}`,
    managedUser: user,
    bookings,
    reviews,
  });
});

exports.renderBookingsManagement = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 10 } = req.query;

  const skip = (page - 1) * limit;
  const bookings = await Booking.find()
    .populate('user', 'username email photo')
    .populate('tour', 'name price')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Booking.countDocuments();
  const pages = Math.ceil(total / limit);

  res.status(200).render('admin/bookings', {
    title: 'Manage Bookings',
    bookings,
    page: parseInt(page),
    pages,
    total,
  });
});

exports.renderReviewsManagement = catchAsync(async (req, res, next) => {
  const { page = 1, limit = 10 } = req.query;

  const skip = (page - 1) * limit;
  const reviews = await Review.find()
    .populate('author', 'username email photo')
    .populate('tour', 'name')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Review.countDocuments();
  const pages = Math.ceil(total / limit);

  res.status(200).render('admin/reviews', {
    title: 'Manage Reviews',
    reviews,
    page: parseInt(page),
    pages,
    total,
  });
});

exports.renderAdminProfile = (req, res) => {
  res.status(200).render('admin/profile', {
    title: 'Admin Profile',
    user: req.user,
  });
};
