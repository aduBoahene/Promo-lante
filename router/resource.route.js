const express = require('express');
const router = express.Router();
const multer = require('multer');

const { GetResourceByUserId, CreateNewResource } = require('../controller/resource.controller')

// Configure multer storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });


router.get('/:userId', GetResourceByUserId);


router.post('/newRes', upload.single('new_resource'), CreateNewResource);







module.exports = router;