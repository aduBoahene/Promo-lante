'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ResourceStatus extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      ResourceStatus.hasMany(models.Resource, {
        foreignKey: 'resource_status_id',  // Make sure this is correct
        as: 'Resource',  // Ensure this alias matches what you use in the query
      });
    }
  }
  ResourceStatus.init({
    resourceStatusName: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'ResourceStatus',
  });
  return ResourceStatus;
};