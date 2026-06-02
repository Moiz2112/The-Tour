const express = require('express');
const {
  renderAdminDashboard,
  renderToursManagement,
  renderEditTourPage,
  renderCreateTourPage,
  renderUsersManagement,
  renderUserDetails,
  renderBookingsManagement,
  renderReviewsManagement,
  renderAdminProfile,
} = require('../controllers/adminViewController');

const {
  createTour,
  updateTour,
  deleteTour,
  deleteUser,
  updateUser,
  updateBooking,
  deleteReview,
  deleteBooking,
  updateAdminProfile,
} = require('../controllers/adminController');

const { protect, restrictTo } = require('../controllers/authController');

const router = express.Router();

// Protect all routes - admin access only
router.use(protect);
router.use(restrictTo('admin'));

router.get('/', (req, res) => {
  res.redirect(`${req.baseUrl}/dashboard`);
});

// Dashboard
router.get('/dashboard', renderAdminDashboard);

// Tours Management (View Routes)
router.get('/tours', renderToursManagement);
router.get('/tours/create', renderCreateTourPage);
router.get('/tours/:id/edit', renderEditTourPage);

// Tours Management (API Routes)
router.post('/tours', createTour);
router.patch('/tours/:id', updateTour);
router.delete('/tours/:id', deleteTour);

// Users Management
router.get('/users', renderUsersManagement);
router.get('/users/:id', renderUserDetails);
router.patch('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Bookings Management
router.get('/bookings', renderBookingsManagement);
router.patch('/bookings/:id', updateBooking);
router.delete('/bookings/:id', deleteBooking);

// Reviews Management
router.get('/reviews', renderReviewsManagement);
router.delete('/reviews/:id', deleteReview);

// Admin Profile
router.get('/profile', renderAdminProfile);
router.patch('/profile', updateAdminProfile);

module.exports = router;
