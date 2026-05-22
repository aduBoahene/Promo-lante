require('dotenv').config();
const { User, Booking, Availability, Pricing, Category, Resource, ResourceType } = require("../models")
const jwt = require("jsonwebtoken")
const { Op } = require('sequelize');
const emailQueue = require('../jobs/emailQueue');

const bcrypt = require("bcrypt");




const { v2: cloudinary } = require('cloudinary');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});


const EditUserProfile = async (req, res) => {
  console.log("editing inside api")
  console.log("req payload", req.body)
  const userId = req.params.userId
  const { firstname, lastname, email, phone_number, category_id, title, bio, profile_picture, experience_years, linkedin_url, specializations } = req.body
  console.log("specialisation", specializations)
  try {
    const user = await User.findOne({
      where: {
        id: userId
      },
      exclude: ["password"]
    })

    if (!user) return res.json({ msg: "User not found" })

    user.firstname = firstname
    user.lastname = lastname
    user.email = email
    user.phone_number = phone_number
    user.title = title
    user.bio = bio
    user.category_id = category_id
    user.linkedin_url = linkedin_url
    user.profile_picture = profile_picture
    user.experience_years = experience_years
    user.specializations = specializations

    if (user.specializations.length > 0 && !user.roles.includes("expert")) {
      user.roles = [...user.roles, "expert"];
    }

    await user.save()

    console.log("user after save", user)

    res.json({
      msg: "User Details Saved Succesfully",
      data: user
    })
  } catch (error) {
    console.log(error)
  }


}



const GetAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: {
        exclude: ['password'], // Exclude the 'password' column
      },
    })
    res.json({ data: users })
  } catch (error) {
    console.log(error)
  }
}

const GetUserById = async (req, res) => {
  const userId = req.params.userId
  console.log("user id", userId)
  try {
    const user = await User.findOne({
      where: {
        id: userId
      },
      attributes: {
        exclude: ['password'],
      },
      include: [
        // {
        //   model: Availability,
        //   as: 'Availability', // Alias used in the association
        //   //attributes: ['id', 'title', 'content'], // Select specific columns
        // },
        {
          model: Pricing,
          as: 'Pricing', // Alias used in the association
          //attributes: ['id', 'title', 'content'], // Select specific columns
        },
        // {
        //   model: Booking,
        //   as: 'Expert', // Alias used in the association
        //   //attributes: ['id', 'title', 'content'], // Select specific columns
        // },
        {
          model: Resource,
          as: 'Resource', // Alias used in the association
          //attributes: ['id', 'title', 'content'], // Select specific columns
          include: [
            {
              model: ResourceType,
              as: "ResourceTypes"
            }
          ]
        },
      ],
    })
    res.json({ data: user })
  } catch (error) {
    console.log(error)
  }
}



const GetAllExperts = async (req, res) => {
  const experts = await User.findAll({
    where: {
      roles: {
        [Op.contains]: ['expert'],
      },
    },
    attributes: {
      exclude: ['password'],
    },
    // include: [
    //   {
    //     model: Availability,
    //     as: 'Availability',
    //     required: true, // Ensures that only users with availability are included
    //   },
    //   {
    //     model: Pricing,
    //     as: 'Pricing',
    //     required: true, // Ensures that only users with availability are included
    //   },
    // ],
  });

  res.json({ data: experts });
};


//const bcrypt = require('bcrypt'); // For password hashing

const CreateUser = async (req, res) => {
  console.log("Full Request Body:", req.body);

  try {
    if (!req.file) {
      return res.status(400).send('No file uploaded.');
    }

    // Upload the file to Cloudinary
    cloudinary.uploader.upload_stream({ resource_type: 'auto' }, async (error, result) => {
      if (error) {
        return res.status(500).send(error);
      }

      const imageUrl = result.secure_url;
      const { firstname, lastname, email, password } = req.body;

      // Check for existing email
      const isEmailExist = await User.findOne({ where: { email } });
      if (isEmailExist) {
        return res.status(409).json({
          status: 'error',
          msg: `Account belonging to ${email} already exists`,
        });
      }

      // Create user
      const newUser = await User.create({
        firstname,
        lastname,
        email,
        password,
        profile_picture: imageUrl,
      });

      res.status(201).json({
        status: 'success',
        msg: 'New user saved',
        data: newUser,
      });
    }).end(req.file.buffer);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      status: 'error',
      msg: 'An internal server error occurred',
    });
  }


};

const GetBasicUserById = async (req, res) => {
  const userId = req.params.basicUserId
  console.log("user id", userId)
  try {
    const user = await User.findOne({
      where: {
        id: userId
      },
      attributes: {
        exclude: ['password'],
      },
      include: [
        {
          model: Category,
          as: "Category"
        }
      ]
    })
    res.json({ data: user })
  } catch (error) {
    console.log(error)
  }
}


const streamUpload = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'auto' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
};



const CreateNewUser = async (req, res) => {
  const { firstname, lastname, email, password, phone } = req.body;
  console.log("file in api", req.file);
  console.log("user frm FR", req.body);

  const hashedPassword = await bcrypt.hash(password, 10);


  let imageUrl = ""; // Default empty image URL

  try {
    if (req.file) {
      // Upload the file to Cloudinary if it exists
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { resource_type: 'auto' },
          (error, result) => {
            if (error) {
              reject(error);
            } else {
              resolve(result);
            }
          }
        );
        stream.end(req.file.buffer);
      });

      imageUrl = result.secure_url;
    }

      // Check for existing email
      const isEmailExist = await User.findOne({ where: { email } });
      if (isEmailExist) {
        return res.status(409).json({
          status: 'error',
          msg: `Account belonging to ${email} already exists`,
        });
      }
  
      // Check for existing phone number
      const isPhoneExist = await User.findOne({ where: { phone_number: phone} });
      if (isPhoneExist) {
        return res.status(409).json({
          status: 'error',
          msg: `Account belonging to ${phone} already exists`,
        });
      }

    // Create user, even if no file was uploaded
    const newUser = await User.create({
      firstname,
      lastname,
      email,
      password: hashedPassword,
      profile_picture: imageUrl, // Can be empty if no file was uploaded
      phone_number: phone
    });

  

    if (!newUser) {
      return res.status(400).json({
        msg: 'An error occurred while creating the user',
      });
    }

    res.status(201).json({
      status: 'success',
      msg: 'New user saved successfully',
      data: newUser,
    });

    await emailQueue.add(
      {
        to: [newUser.email, "devpatrick007@gmail.com"],
        subject: 'Welcome to ConnectNow',
        html: `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to ConnectNow!</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background: #ffffff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .header {
            font-size: 24px;
            font-weight: bold;
            color: #333;
        }
        .content {
            font-size: 16px;
            color: #666;
            margin: 20px 0;
        }
        .button {
            display: inline-block;
            background-color: #007bff;
            color: #ffffff;
            padding: 12px 24px;
            border-radius: 5px;
            text-decoration: none;
            font-weight: bold;
        }
        .footer {
            margin-top: 20px;
            font-size: 12px;
            color: #999;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">Welcome ${newUser.firstname} ${newUser.lastname}!</div>
        <div class="content">
            Thank you for signing up! We’re excited to have you on board.
            Get started by exploring our platform and making the most of our features.
        </div>
        <a href=${process.env.APP_URL} class="button">Get Started</a>
        <div class="footer">
            If you have any questions, feel free to <a href="mailto:support@yourapp.com">contact us</a>.
            <br>© [Year] [Your App Name]. All rights reserved.
        </div>
    </div>
</body>
</html>
`
      },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
      }
    );

  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ msg: 'Internal server error', error: error.message });
  }
};


const LoginUser = async (req, res) => {
  const { email, password } = req.body;
  console.log("Login attempt:", email, password);

  try {
    const foundUser = await User.findOne({ where: { email } });
    if (!foundUser) {
      return res.status(404).json({ error: "User not found" });
    }

    console.log("found user", foundUser)

    const isPasswordValid = await bcrypt.compare(password, foundUser.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid Credentials, Try Again" });
    }

    const token = jwt.sign(
      { id: foundUser.id, email: foundUser.email, name: foundUser.name },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );


    return res.status(200).json({
      user: foundUser,
      accessToken: token,
    });

  } catch (error) {
    console.error("Login error:", error); // Log full error for debugging
    return res.status(500).json({ error: "Internal server error" });
  }
};






module.exports = {
  LoginUser, CreateUser, GetAllUsers, GetAllExperts, GetUserById, GetBasicUserById, EditUserProfile, CreateNewUser
}


