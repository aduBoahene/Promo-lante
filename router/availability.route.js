const express = require('express');
const router = express.Router();
const { GetAvailabilityByUserId, CreateAvailability} = require('../controller/availability.controller')

router.get('/:userId', GetAvailabilityByUserId);


router.post('/',CreateAvailability);



module.exports = router;