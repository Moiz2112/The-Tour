const Tour = require('../models/tourModel');
const User = require('../models/userModel');
const Booking = require('../models/bookingModel');
const Review = require('../models/reviewModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const { toUsdAmount } = require('../utils/currency');

// ========================
// TOURS API
// ========================
exports.createTour = catchAsync(async (req, res, next) => {
  const { name, duration, maxGroupSize, difficulty, price, summary, description, imageCover } = req.body;

  // Validate required fields
  if (!name || !duration || !maxGroupSize || !difficulty || !price) {
    return next(new AppError('Please provide all required fields', 400));
  }

  const tour = await Tour.create({
    name,
    duration,
    maxGroupSize,
    difficulty,
    price: toUsdAmount(price),
    summary,
    description,
    imageCover: imageCover || 'tour-default.jpg',
  });

  res.status(201).json({
    status: 'success',
    data: {
      tour,
    },
  });
});

exports.updateTour = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, duration, maxGroupSize, difficulty, price, summary, description } = req.body;

  // Find and update tour
  const tour = await Tour.findByIdAndUpdate(
    id,
    {
      name,
      duration,
      maxGroupSize,
      difficulty,
      price: typeof price !== 'undefined' ? toUsdAmount(price) : undefined,
      summary,
      description,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!tour) {
    return next(new AppError('Tour not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Tour updated successfully',
    data: {
      tour,
    },
  });
});

exports.deleteTour = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const tour = await Tour.findByIdAndDelete(id);

  if (!tour) {
    return next(new AppError('Tour not found', 404));
  }

  res.status(204).json({
    status: 'success',
    message: 'Tour deleted successfully',
  });
});

// ========================
// USERS API
// ========================
exports.deleteUser = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const user = await User.findByIdAndDelete(id);

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  // Delete user bookings
  await Booking.deleteMany({ user: id });
  // Keep reviews consistent with the admin UI expectation and avoid orphaned refs.
  await Review.deleteMany({ author: id });

  res.status(204).json({
    status: 'success',
    message: 'User deleted successfully',
  });
});

exports.updateUser = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const allowedFields = ['username', 'email', 'role', 'photo'];

  const updates = {};
  allowedFields.forEach((field) => {
    if (typeof req.body[field] !== 'undefined') {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).select('-password');

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'User updated successfully',
    data: {
      user,
    },
  });
});

exports.updateBooking = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const allowedFields = ['price', 'paid'];
  const updates = {};

  allowedFields.forEach((field) => {
    if (typeof req.body[field] !== 'undefined') {
      updates[field] =
        field === 'price' ? toUsdAmount(req.body[field]) : req.body[field];
    }
  });

  const booking = await Booking.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  })
    .populate('user', 'username email photo')
    .populate('tour', 'name price');

  if (!booking) {
    return next(new AppError('Booking not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Booking updated successfully',
    data: {
      booking,
    },
  });
});

// ========================
// BOOKINGS API
// ========================
exports.deleteBooking = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const booking = await Booking.findByIdAndDelete(id);

  if (!booking) {
    return next(new AppError('Booking not found', 404));
  }

  res.status(204).json({
    status: 'success',
    message: 'Booking deleted successfully',
  });
});

// ========================
// REVIEWS API
// ========================
exports.deleteReview = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const review = await Review.findByIdAndDelete(id);

  if (!review) {
    return next(new AppError('Review not found', 404));
  }

  res.status(204).json({
    status: 'success',
    message: 'Review deleted successfully',
  });
});

// ========================
// ADMIN PROFILE API
// ========================
exports.updateAdminProfile = catchAsync(async (req, res, next) => {
  const { username, email } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { username, email },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    status: 'success',
    message: 'Profile updated successfully',
    data: {
      user,
    },
  });
});

