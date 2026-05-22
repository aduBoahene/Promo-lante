// routes/jobPoster.js
const express = require('express');
const router = express.Router();
const { GetBookingByExpertId, CreateBooking, GetBookingByUserId} = require('../controller/booking.controller')

router.get('/:expertId', GetBookingByExpertId);

router.get('/:userId', GetBookingByUserId);



//Create a new job poster
router.post('/',CreateBooking);



module.exports = router;