// routes/jobPoster.js
const express = require('express');
const router = express.Router();
const { GetPricngByUserId, CreatePricing, DeletePricing} = require('../controller/pricing.controller')

router.get('/:userId', GetPricngByUserId);

router.delete('/:id', DeletePricing);



//Create a new job poster
router.post('/',CreatePricing);



module.exports = router;