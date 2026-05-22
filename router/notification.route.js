const express = require('express');
const router = express.Router();
const { GetUserNotificationById, CreateNotification } = require('../controller/notification.controller')



router.get('/:userId', GetUserNotificationById);

router.post("/", CreateNotification)




module.exports = router;