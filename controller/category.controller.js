const {Category, User} = require("../models")
const jwt = require("jsonwebtoken")
const { Op } = require('sequelize');



const GetAllCategory = async (req, res) => {
    try {
        const categories = await Category.findAll({})
        res.json({ data: categories })
    } catch (error) {
        console.log(error)
    }
}

const GetCategoryWithExpert = async (req, res) => {
    const categoryId = req.params.categoryId;
    console.log("categoryId", categoryId);
    try {
        const categoryWithExperts = await Category.findAll({
            where: { id: categoryId },
            include: {
                model: User,
                as: "Users", // Use the alias defined in the association
                required: false, // This ensures the Category is returned even if there are no Users
                where: {
                    roles: {
                        [Op.contains]: ["expert"], // Check if roles array includes "expert"
                    },
                },
            },
        });

        res.json({ data: categoryWithExperts });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

  
  




module.exports={
    GetAllCategory, GetCategoryWithExpert
}

