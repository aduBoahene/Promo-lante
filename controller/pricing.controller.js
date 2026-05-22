const {Booking, User, Pricing} = require("../models")


const CreatePricing = async (req,res)=> {
    const {duration, amount, user_id} = req.body
    try {
        const newPricing = await Pricing.create({
            duration,amount,user_id
        });

        if(!newPricing) return res.json({
            status: 'error',
          msg: 'An error occurred while creating new Pricing',
        })

        res.status(201).json({
            status: 'success',
            msg: 'New Pricing saved',
            data: newPricing,
          });

    } catch (error) {
        console.log("newPricing error", error)
    }
}


const GetPricngByUserId = async (req,res)=>{
    const userId = req.params.userId
    try {
        const price = await Pricing.findAll({
            where:{
                user_id: userId
              },
        
        })
        res.json({ data: price })

    } catch (error) {
        
    }
}

const DeletePricing = async (req, res)=>{
    const pricingId = req.params.id;
    console.log("pricing id", pricingId)

    try {
      const pricing = await Pricing.findByPk(pricingId);
  
      if (!pricing) {
        return res.status(404).json({ error: 'Pricing not found' });
      }
  
      await pricing.destroy();
      res.status(200).json({ message: 'Pricing deleted successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'An error occurred while deleting the Pricing' });
    }
}

module.exports = {
    CreatePricing,
    GetPricngByUserId, DeletePricing
}
//