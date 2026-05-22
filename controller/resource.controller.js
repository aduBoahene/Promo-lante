const { User, ResourceStatus, ResourceType, Resource } = require("../models")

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


const GetResourceByUserId = async (req, res) => {
    const userId = req.params.userId;

    try {
        const resource = await Resource.findAll({
            where: { user_id: userId },
            include: [
                { model: ResourceType, as: "ResourceTypes" },
                { model: ResourceStatus, as: "ResourceStatuses" }
            ]
        });

        if (!resource) {
            return res.json({ msg: "An error occured" });
        }

        res.status(200).json({ msg: "Resource found", data: resource });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};


const GetResourceTypes = async (req, res) => {
   
    try {
        const resourceTypes = await ResourceType.findAll();
        res.json(resourceTypes);
      } catch (error) {
        console.error('Error fetching resource types:', error);
        res.status(500).json({ error: 'rt' });
      }
};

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


const CreateNewResource = async (req, res)=>{
    const { resourceTitle, resourceDescription,resourceType, resourceStatus, user_id } = req.body;
    console.log("file in api", req.file);
    console.log("resource frm FR", req.body);

    if(!req.file){
        return res.json({
            msg: "No File Selected"
        })
    }

    let imageUrl = ""; // Default empty image URL
  
    try {
      if (req.file) {
        // Upload the file to Cloudinary if it exists
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { resource_type: 'auto', type: "upload" },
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

    const newRes = await Resource.create({
        resourceTitle, 
        resource_description: resourceDescription, 
        resource_status_id: resourceStatus, 
        resource_type_id: resourceType,
        user_id,
        resource_url: imageUrl
    })

    if(!newRes){
        return res.json({
            msg: "An error occured"
        })
    }


    res.json({
        msg:"Resource Saved Succesfully",
        data: newRes
    })



}
catch(error){
console.log("res error", error)
}

}


module.exports = {
    GetResourceByUserId, GetResourceStatuses, GetResourceTypes, CreateNewResource
}