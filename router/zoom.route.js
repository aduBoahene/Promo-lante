
const express = require('express');
const { createZoomCall } = require('../controller/zoom.controller');
const router = express.Router();


router.post('/zoom/create-meeting', createZoomCall);


module.exports = router;//