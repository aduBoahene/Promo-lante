require('dotenv').config();
const express = require('express');
const { Op, Sequelize } = require("sequelize");

const app = express();
const { sequelize } = require('./models'); // Import Sequelize instance
const logger = require('morgan');
const cors = require("cors")
const axios = require('axios');
const bodyParser = require('body-parser');
const emailQueue = require('./jobs/emailQueue');

const { User, Category, Availability, Status, Booking, Notification } = require("./models"); // Import models

const corsOptions = {
    origin: ["https://connect-now-web.vercel.app","http://localhost:3000"] ,// Allow only your frontend
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true, // Allow cookies if needed
  };
  
  app.use(cors(corsOptions));



// const {getZoomAccessToken} = require('./util/getZoomAccessToken')
const getAccessToken = require('./util/getZoomAccessToken'); // Import the function


app.use(cors())
app.use(logger('dev'))

// Middleware to parse JSON bodies
app.use(bodyParser.json()); // For parsing application/json
app.use(bodyParser.urlencoded({ extended: true })); // For parsing application/x-www-form-urlencoded
app.use((req, res, next) => {
    req.setTimeout(60000); // 60 seconds
    next();
});


const errorHandler = require('./errorHandler');
const userRouter = require('./router/user.route');
const categoryRouter = require('./router/category.route');
const bookingRouter = require('./router/booking.route');
const pricingRouter = require('./router/pricing.route');
const availabilityRouter = require('./router/availability.route');
const resourceRouter = require('./router/resource.route');
const resourceTypeRouter = require('./router/resourceTypes.route');
const resourceStatusRouter = require('./router/resourceStatus.route');
const notificationRouter = require('./router/notification.route');

const CustomErrorHandler = require('./CustomErrorHandler');


const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');


// Configure cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});


// Configure multer storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Route to handle file upload
app.post('/upload', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send('No file uploaded.');
        }

        // Upload the file to cloudinary
        const result = await cloudinary.uploader.upload_stream(
            { resource_type: 'auto' },
            (error, result) => {
                if (error) {
                    return res.status(500).send(error);
                }
                res.status(200).send({
                    message: 'File uploaded successfully',
                    url: result.secure_url
                });
            }
        ).end(req.file.buffer);
    } catch (error) {
        res.status(500).send(error);
    }
});


function combineDateTime(meetingDate, meetingTime) {
    // Convert date to YYYY-MM-DD format
    const datePart = new Date(meetingDate).toISOString().split("T")[0];

    // Create full datetime string
    const dateTimeString = `${datePart}T${meetingTime}Z`;

    // Convert to Date object and format correctly
    const dateTime = new Date(dateTimeString);
    return dateTime.toISOString().replace(/\.\d{3}Z$/, "Z"); // Remove milliseconds
}



app.post('/api/zoom/create-meeting', async (req, res) => {
    const userId = req.body.userId
    const expertId = req.body.expertId

    console.log("formatted date string", combineDateTime(req.body.meetingDate, req.body.meetingTime))


    console.log("meeting date, meeting time", req.body.meetingDate, req.body.meetingTime)

    const transaction = await sequelize.transaction(); // Start transaction


    try {
        const accessToken = await getAccessToken();
        const { meetingDate, duration, meetingTitle, meetingTime, amount, userEmail, expertEmail } = req.body;
        console.log("log payload", req.body)
        //console.log('Attempting to create meeting with token:', accessToken.substring(0, 10) + '...');

        const meetingResponse = await axios.post(
            'https://api.zoom.us/v2/users/me/meetings',
            {
                topic: meetingTitle,
                type: 2,
                start_time: combineDateTime(meetingDate, meetingTime),
                duration: duration,
                timezone: "UTC",
                settings: {
                    host_video: true,
                    participant_video: true,
                    join_before_host: true,
                    mute_upon_entry: true,
                    waiting_room: false
                }
            },
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        console.log('Meeting creation successful:', meetingResponse.data);


        // 1. Fetch the status ID dynamically from the Status table
        const upcomingStatus = await Status.findOne({
            where: { statusname: 'Upcoming' }
        });

        if (!upcomingStatus) {
            throw new Error('Upcoming status not found');
        }


        console.log("api booking to be saved", {
            meetingDate: meetingDate,
            meetingTime: meetingTime,
            duration: duration,
            amount: amount,
            user_id: userId,
            expert_id: expertId,
            status_id: upcomingStatus.id,
            userEmail,
            expertEmail
        })

        // Save meeting in bookings table
        const newBooking = await Booking.create({
            meetingDate: meetingDate,
            meetingTime: meetingTime,
            duration: duration,
            amount: amount,
            user_id: userId,
            expert_id: expertId,
            status_id: upcomingStatus.id,
            userEmail,
            expertEmail
        }, { transaction });

        console.log("new booking", newBooking)

        const availabilityToFlag = await Availability.findOne({
            where: {
                [Op.and]: [
                    { availabile_date: meetingDate },
                    { available_time: meetingTime }
                ]
            }
        });
        
        if (availabilityToFlag) {
            availabilityToFlag.isAvailable = false;
            await availabilityToFlag.save(); // Save the changes
            console.log("Availability updated successfully.");
        } else {
            console.log("No matching availability found.");
        }

        //TODO: send new notification to both user and expert
        const userNotification = await Notification.create({
            notificationMessage: `Your Booking has been created`,
            notificationTitle: "Booking Confirmed",
            user_id: userId,
            notification_type_id : 3
        })

        await userNotification.save()

        const expertNotification = await Notification.create({
            notificationMessage: `You have a new Booking, View details in booking Session`,
            notificationTitle: "Booking Confirmed",
            user_id: expertId,
            notification_type_id : 3
        })

        await expertNotification.save()

        //await 

        // Commit the transaction after successful Zoom meeting and booking creation
        await transaction.commit();


        // Send Email to User  
        await emailQueue.add(
            {
                to: ["devpatrick007@gmail.com", userEmail],
                subject: 'Booking Confirmation',
                body: `Hi, your booking is confirmed!
        Title: ${meetingTitle}
        Date: ${meetingTime}
        Duration: ${duration} minutes
        Zoom Link: ${meetingResponse.data.join_url}`,
                html: `
                 <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Zoom Meeting Confirmation</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: Arial, sans-serif; -webkit-font-smoothing: antialiased;">
    <!-- Email container -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#f8fafc" style="padding: 20px;">
        <tr>
            <td align="center">
                <!-- Main content container -->
                <table width="600" border="0" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); max-width: 600px;">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 24px 32px; border-bottom: 1px solid #e2e8f0;">
                            <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                <tr>
                                    <td>
                                        <table border="0" cellspacing="0" cellpadding="0" align="left">
                                            <tr>
                                                <td style="font-size: 20px; font-weight: 600; color: #1e293b;">
                                                    📅 Zoom Meeting
                                                </td>
                                            </tr>
                                        </table>
                                        <table border="0" cellspacing="0" cellpadding="0" align="right">
                                            <tr>
                                                <td style="background-color: #22c55e; color: white; padding: 4px 16px; border-radius: 999px; font-size: 14px;">
                                                    Confirmed
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Main Content -->
                    <tr>
                        <td style="padding: 24px 32px;">
                            <h1 style="font-size: 30px; font-weight: 700; color: #1e293b; margin: 0 0 16px 0;">Your Meeting is Confirmed!</h1>
                            <p style="color: #475569; line-height: 1.6; margin: 0 0 32px 0;">
                                Thank you for scheduling your meeting. Below are your meeting details.
                            </p>

                            <!-- Meeting Details -->
                            <table width="100%" border="0" cellspacing="0" cellpadding="24" bgcolor="#f8fafc" style="border-radius: 8px; margin-bottom: 32px;">
                                <tr>
                                    <td>
                                        <h2 style="font-size: 20px; font-weight: 600; color: #1e293b; margin: 0 0 24px 0;">Meeting Details</h2>
                                        
                                        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 16px;">
                                            <tr>
                                                <td width="24">🗓️</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Topic</p>
                                                    <p style="color: #475569; margin: 4px 0;">${meetingResponse.data.topic}</p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td width="24">⏰</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Date & Time</p>
                                                    <p style="color: #475569; margin: 4px 0;">${meetingResponse.data.start_time}</p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td width="24">⏳</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Duration</p>
                                                    <p style="color: #475569; margin: 4px 0;">${meetingResponse.data.duration} minutes</p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td width="24">🌍</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Timezone</p>
                                                    <p style="color: #475569; margin: 4px 0;">${meetingResponse.data.timezone}</p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td width="24">🔒</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Meeting Password</p>
                                                    <p style="color: #475569; margin: 4px 0;">${meetingResponse.data.password}</p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td width="24">🔗</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Join Link</p>
                                                    <p style="margin: 4px 0;"><a href="${meetingResponse.data.join_url}" style="color: #3b82f6; text-decoration: none;">Click here to join</a></p>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td bgcolor="#f8fafc" style="padding: 24px 32px; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px;">
                            <p style="color: #475569; text-align: center;">📌 <strong>Additional Notes:</strong></p>
                            <ul style="color: #475569; padding-left: 20px;">
                                <li>Please join a few minutes early to test your setup.</li>
                                <li>Your microphone will be muted upon entry.</li>
                                <li>Video is enabled for both host and participants.</li>
                                <li>A waiting room is enabled, so the host must admit you.</li>
                            </ul>
                            <p style="text-align: center; font-size: 14px; color: #64748b;">
                                <a href="#" style="color: #3b82f6; text-decoration: none;">View Cancellation Policy</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>


                `
            },
            {
                attempts: 3,
                backoff: { type: 'exponential', delay: 5000 },
            }
        );

        //send email to Expert
        await emailQueue.add(
            {
                to: ["devpatrick007@gmail.com", expertEmail],
                subject: 'Booking Confirmation',
                body: `Hi, You have a new Booking!
        Title: ${meetingTitle}
        Date: ${meetingTime}
        Duration: ${duration} minutes
        Zoom Link: ${meetingResponse.data.join_url}`,
                html: `
                 <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Zoom Meeting Confirmation</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: Arial, sans-serif; -webkit-font-smoothing: antialiased;">
    <!-- Email container -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" bgcolor="#f8fafc" style="padding: 20px;">
        <tr>
            <td align="center">
                <!-- Main content container -->
                <table width="600" border="0" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); max-width: 600px;">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 24px 32px; border-bottom: 1px solid #e2e8f0;">
                            <table width="100%" border="0" cellspacing="0" cellpadding="0">
                                <tr>
                                    <td>
                                        <table border="0" cellspacing="0" cellpadding="0" align="left">
                                            <tr>
                                                <td style="font-size: 20px; font-weight: 600; color: #1e293b;">
                                                    📅 Zoom Meeting
                                                </td>
                                            </tr>
                                        </table>
                                        <table border="0" cellspacing="0" cellpadding="0" align="right">
                                            <tr>
                                                <td style="background-color: #22c55e; color: white; padding: 4px 16px; border-radius: 999px; font-size: 14px;">
                                                    Confirmed
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Main Content -->
                    <tr>
                        <td style="padding: 24px 32px;">
                            <h1 style="font-size: 30px; font-weight: 700; color: #1e293b; margin: 0 0 16px 0;">Your Meeting is Confirmed!</h1>
                            <p style="color: #475569; line-height: 1.6; margin: 0 0 32px 0;">
                                Thank you for scheduling your meeting. Below are your meeting details.
                            </p>

                            <!-- Meeting Details -->
                            <table width="100%" border="0" cellspacing="0" cellpadding="24" bgcolor="#f8fafc" style="border-radius: 8px; margin-bottom: 32px;">
                                <tr>
                                    <td>
                                        <h2 style="font-size: 20px; font-weight: 600; color: #1e293b; margin: 0 0 24px 0;">Meeting Details</h2>
                                        
                                        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 16px;">
                                            <tr>
                                                <td width="24">🗓️</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Topic</p>
                                                    <p style="color: #475569; margin: 4px 0;">${meetingResponse.data.topic}</p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td width="24">⏰</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Date & Time</p>
                                                    <p style="color: #475569; margin: 4px 0;">${meetingResponse.data.start_time}</p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td width="24">⏳</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Duration</p>
                                                    <p style="color: #475569; margin: 4px 0;">${meetingResponse.data.duration} minutes</p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td width="24">🌍</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Timezone</p>
                                                    <p style="color: #475569; margin: 4px 0;">${meetingResponse.data.timezone}</p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td width="24">🔒</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Meeting Password</p>
                                                    <p style="color: #475569; margin: 4px 0;">${meetingResponse.data.password}</p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td width="24">🔗</td>
                                                <td style="padding-left: 12px;">
                                                    <p style="font-weight: 500; color: #334155; margin: 0;">Join Link</p>
                                                    <p style="margin: 4px 0;"><a href="${meetingResponse.data.join_url}" style="color: #3b82f6; text-decoration: none;">Click here to join</a></p>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td bgcolor="#f8fafc" style="padding: 24px 32px; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px;">
                            <p style="color: #475569; text-align: center;">📌 <strong>Additional Notes:</strong></p>
                            <ul style="color: #475569; padding-left: 20px;">
                                <li>Please join a few minutes early to test your setup.</li>
                                <li>Your microphone will be muted upon entry.</li>
                                <li>Video is enabled for both host and participants.</li>
                                <li>A waiting room is enabled, so the host must admit you.</li>
                            </ul>
                            <p style="text-align: center; font-size: 14px; color: #64748b;">
                                <a href="#" style="color: #3b82f6; text-decoration: none;">View Cancellation Policy</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>


                `
            },
            {
                attempts: 3,
                backoff: { type: 'exponential', delay: 5000 },
            }
        );

        res.status(201).json({
            status: 'success',
            msg: 'Meeting created and booking saved',
            meetingData: meetingResponse.data,
            bookingData: newBooking,
        });
    } catch (error) {
        console.error('Detailed error:', {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            headers: error.response?.headers,
            message: error.message
        });

        res.status(error.response?.status || 500).json({
            error: 'Failed to create meeting or booking',
            details: error.response?.data || error.message,
        });
    }
});


app.post("/api/mainSearch", async (req, res) => {
    const { searchTerm } = req.body
    try {
        // Define search conditions for User table
        const userCondition = {
            [Op.and]: [
                {
                    [Op.or]: [
                        { firstname: { [Op.iLike]: `%${searchTerm}%` } },  // Search name
                        //{ email: { [Op.iLike]: `%${searchTerm}%` } }, // Search email
                        { lastname: { [Op.iLike]: `%${searchTerm}%` } }, // Search email
                        { title: { [Op.iLike]: `%${searchTerm}%` } }, // Search email
                        {
                            [Op.or]: [
                              Sequelize.literal(
                                `array_to_string("specializations", ',') ILIKE '%${searchTerm}%'`
                              ) // Use array_to_string for partial match in array
                            ]
                          }

                    ],
                },
                { roles: { [Op.contains]: ["expert"] } }, // Check if "expert" is in the roles array
            ],
        };

        // Define search conditions for Category table
        const categoryCondition = {
            [Op.or]: [{ categoryName: { [Op.iLike]: `%${searchTerm}%` } }], // Search category name
        };

        // Define search conditions for SubCategory table
        // const subCategoryCondition = {
        //   [Op.or]: [{ name: { [Op.iLike]: `%${searchTerm}%` } }], // Search subcategory name
        // };

        // Perform search queries
        const users = await User.findAll({ where: userCondition });
        const categories = await Category.findAll({ where: categoryCondition });
        //const subCategories = await SubCategory.findAll({ where: subCategoryCondition });

        return res.json({
            data: {
                users,
                categories,
                // subCategories 
            }
        });
    } catch (error) {
        console.error("Error searching database:", error);
    }
})



function toISOStringUTC(dateStr, timeStr) {
    console.log("dat and time", dateStr, timeStr);

    // Extract date part only
    const datePart = dateStr.split("T")[0];  // Extracts "2025-02-12"

    // Construct a valid UTC ISO date-time string
    const fullDateTime = `${datePart}T${timeStr}.000Z`;  // "2025-02-12T11:02:00.000Z"

    // Create a Date object in UTC
    const utcDateTime = new Date(fullDateTime);

    // Check for invalid date
    if (isNaN(utcDateTime.getTime())) {
        throw new Error(`Invalid date-time value: ${fullDateTime}`);
    }

    return utcDateTime.toISOString();
}


app.post("/google-login", async (req, res) => {
    try {
      const { name, email, image, provider } = req.body;
  
      let user = await User.findOne({ where: { email } });
  
      if (!user) {
        // Create a new user if they don't exist
        user = await User.create({
          name,
          email,
          image,
          provider: provider || "google",
        });
      }
  
      // Generate JWT token just like in LoginUser
      const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: "24h" }
      );
  
      res.status(200).json({
        user,
        accessToken: token,
      });
    } catch (error) {
      console.error("Google Login Error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }

})


app.get("/", (req, res) => {
    res.json({ msg: "Welcome to Simple Express Api" })
})


app.use('/api/user', userRouter);
app.use('/api/category', categoryRouter);
app.use('/api/booking', bookingRouter);
app.use('/api/pricing', pricingRouter);
app.use('/api/availability', availabilityRouter);
app.use('/api/resource', resourceRouter);
app.use('/api/resourceType', resourceTypeRouter);
app.use('/api/resourceStatus', resourceStatusRouter);
app.use('/api/notification', notificationRouter);



app.all('*', (req, res, next) => {
    const err = CustomErrorHandler.notFound(`Cant match ${req.originalUrl} to any route in application`)
    next(err)
})


app.use(errorHandler)




module.exports = app;