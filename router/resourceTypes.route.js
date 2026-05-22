const express = require('express');
const router = express.Router();
const { GetResourceByUserId, GetResourceTypes, GetResourceStatuses } = require('../controller/resourceTypes.controller')



router.get('/', GetResourceTypes);






module.exports = router;