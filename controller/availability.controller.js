const { Booking, User, Availability } = require("../models")

const { Op } = require("sequelize");



const CreateAvailability = async (req, res) => {
    const { available_date, available_time, isAvailable, user_id } = req.body
    try {
        const newAvailabilty = await Availability.create({
            availabile_date: available_date, available_time, isAvailable, user_id
        });

        if (!newAvailabilty) return res.json({
            status: 'error',
            msg: 'An error occurred while creating booking',
        })

        res.status(201).json({
            status: 'success',
            msg: 'New Booking saved',
            data: newAvailabilty,
        });

    } catch (error) {
        console.log("booking error", error)
    }
}




const GetAvailabilityByUserId = async (req, res) => {
    const userId = req.params.userId;

    try {
        const today = new Date(); // Get today's date
        today.setHours(0, 0, 0, 0); // Set time to midnight to compare only dates

        const availabilityData = await Availability.findAll({
            where: { 
                user_id: userId,
                availabile_date: {
                    [Op.gte]: today, // Filter out past dates
                }
            }, 
            attributes: ["availabile_date", "available_time", "isAvailable"],
            raw: true, 
        });

        // Object to store grouped availability
        const groupedAvailability = {};

        // Iterate over each availability record
        availabilityData.forEach(({ availabile_date, available_time, isAvailable }) => {
            // If this date is not yet in the object, initialize it
            if (!groupedAvailability[availabile_date]) {
                groupedAvailability[availabile_date] = {
                    userId: parseInt(userId),
                    availableDate: availabile_date,
                    availableTimes: [],
                };
            }
            // Push the time slot into the correct date group
            groupedAvailability[availabile_date].availableTimes.push({
                time: available_time,
                isAvailable: isAvailable.toString(),
            });
        });

        // Convert the object values into an array
        const result = Object.values(groupedAvailability);

        res.json({ data: result });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};












module.exports = { CreateAvailability, GetAvailabilityByUserId}
