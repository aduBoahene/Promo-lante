'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Resource extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Resource.belongsTo(models.ResourceStatus, {
        foreignKey: 'resource_status_id',  // Make sure this is correct
        as: 'ResourceStatuses',  // Ensure this alias matches what you use in the query
      });

      Resource.belongsTo(models.ResourceType, {
        foreignKey: 'resource_type_id',  // Make sure this is correct
        as: 'ResourceTypes',  // Ensure this alias matches what you use in the query
      });

      Resource.belongsTo(models.User, {
        foreignKey: 'user_id',  // Make sure this is correct
        as: 'Users',  // Ensure this alias matches what you use in the query
      });
    }
  }
  Resource.init({
    resourceTitle: DataTypes.STRING,
    resource_type_id: DataTypes.INTEGER,
    resource_status_id: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER,
    resource_url: DataTypes.STRING,
    resource_description: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Resource',
  });
  return Resource;
};