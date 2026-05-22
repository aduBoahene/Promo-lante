const {Booking, User, Status, Category} = require("../models")


const CreateBooking = async (req,res)=> {
    const {meetingDate, meetingTime,meetingDuration, amount, userId, expertId } = req.body
    try {
        const newBooking = await Booking.create({
            meetingDate: meetingDate,
            meetingTime: meetingTime,
            duration: meetingDuration,
            amount: amount,
            user_id: userId,
            expert_id: expertId,
        });

        if(!newBooking) return res.json({
            status: 'error',
          msg: 'An error occurred while creating booking',
        })

        res.status(201).json({
            status: 'success',
            msg: 'New Booking saved',
            data: newBooking,
          });

    } catch (error) {
        console.log("booking error", error)
    }
}


const GetBookingByExpertId = async (req,res)=>{
    const expertId = req.params.expertId
    console.log("expert id", req.params)
    try {
        const booking = await Booking.findAll({
            where:{
                expert_id: expertId
              },
              include: [
                {
                  model: User, // Include the User model
                  as: "User",
                  attributes: ['firstname', 'lastname','title'], // Include only firstname and lastname
                },
                {
                    model: User, // Include the User model
                    as: "Expert",
                    attributes: ['firstname', 'lastname','title'], // Include only firstname and lastname
                    include: [
                        {
                            model: Category,
                            as: "Category",
                            attributes: ['categoryName'], // Include only firstname and lastname
                        }
                      ]
                  },
                  {
                    model: Status, // Include the User model
                    as: "Status",

                  },
              ],
        })
        res.json({ data: booking })

    } catch (error) {
        console.log(error)
    }
}


const GetBookingByUserId = async (req,res)=>{
    const userId = req.params.userId
    console.log("user id", req.params)
    try {
        const booking = await Booking.findAll({
            where:{
                user_id: userId
              },
            //   include: [
            //     {
            //       model: User, 
            //       as: "User",
            //       attributes: ['firstname', 'lastname','title'], 
            //     },
            //     {
            //         model: User, 
            //         as: "Expert",
            //         attributes: ['firstname', 'lastname','title'], 
            //         include: [
            //             {
            //                 model: Category,
            //                 as: "Category",
            //                 attributes: ['categoryName'], 
            //             }
            //           ]
            //       },
            //       {
            //         model: Status, 
            //         as: "Status",

            //       },
            //   ],
        })
        res.json({ data: booking })

    } catch (error) {
        console.log(error)
    }
}


module.exports = {
    CreateBooking,
    GetBookingByExpertId,
    GetBookingByUserId
}
