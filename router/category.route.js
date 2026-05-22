// routes/jobPoster.js
const express = require('express');
const router = express.Router();
const { GetAllCategory, GetCategoryWithExpert } = require('../controller/category.controller');


//
router.get('/', GetAllCategory);

router.get('/expert/:categoryId', GetCategoryWithExpert);




module.exports = router;