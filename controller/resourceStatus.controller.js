const { ResourceStatus } = require("../models")



const GetResourceStatuses = async (req, res) => {
    try {
        const resourceStatuses = await ResourceStatus.findAll({})
        res.json({
            msg: "Resource status",
            data: resourceStatuses
        })
    } catch (error) {
        console.log(error)
    }

}


module.exports = {
     GetResourceStatuses
}