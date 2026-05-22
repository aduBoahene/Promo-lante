const {NotificationType, User, Notification} = require("../models")


const GetUserNotificationById = async (req, res)=>{
    const userId = req.params.userId

    try {
        const notifications = await Notification.findAll({
            where:{
                user_id: userId
            },
            include:[
                {
                    model: NotificationType,
                    as: "NotificationType"
                },
                // {
                //     model: User,
                //     as: "User"
                // }
            ]
        });
    
        if(notifications.length == 0) return res.json({
            msg:"No notification was found"
        })
    
        res.json({
            msg:'Notifications found',
            data: notifications
        })
    } catch (error) {
        console.log("notification error", error)
    }
  
}

const CreateNotification = async (req,res)=>{
    const {user_id, requester} = req.body

    const newNotification = await Notification.create({
        notificationMessage: `${requester} Wants to Remind You To Set Your Availability and Reates for a Session`,
        notificationTitle: "Set Your Availability and Rates",
        user_id,
        notification_type_id : 3
    })

    if(!newNotification) return res.json({
        msg: "An Error Occured",
    })


    res.json({
        msg: 'Success',
        data: newNotification
    })
}


module.exports={
    GetUserNotificationById, CreateNotification
}


