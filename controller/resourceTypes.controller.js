const { ResourceType } = require("../models")



const GetResourceTypes = async (req, res) => {
    try {
        const resourceTypes = await ResourceType.findAll();
        res.json({data: resourceTypes});
      } catch (error) {
        console.error('Error fetching resource types:', error);
        res.status(500).json({ error: 'rt' });
      }
};



module.exports = {
    GetResourceTypes
}