const express = require('express');
const router = express.Router();
const {  GetResourceStatuses } = require('../controller/resourceStatus.controller')

router.get('/', GetResourceStatuses);




module.exports = router;