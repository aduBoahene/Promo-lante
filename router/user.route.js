// routes/jobPoster.js
const express = require('express');
const multer = require('multer');
const router = express.Router();
const { 
    LoginUser, 
    GetAllUsers, 
    CreateUser, 
    GetAllExperts, 
    GetCategoryWithExpert, 
    GetUserById, GetBasicUserById, EditUserProfile, CreateNewUser } = require('../controller/user.controller')
//const { GetAllUsers } = require('../controller/user.controller')
//const upload = multer({ dest: 'uploads/' }); // Temp storage for files



// Configure multer storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

//
// Get all job posters
router.get('/', GetAllUsers);


router.get('/user/:userId', GetUserById);
router.put('/user/:userId', EditUserProfile);


router.get('/basicuser/:basicUserId', GetBasicUserById);



//router.post('/', upload.single('profile_picture'), CreateUser);

router.post('/new', upload.single('profile_picture'), CreateNewUser);


router.get('/experts',GetAllExperts);



router.post('/login', LoginUser);

module.exports = router;//