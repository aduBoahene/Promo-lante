'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ResourceType extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      ResourceType.hasMany(models.Resource, {
        foreignKey: 'resource_type_id',  // Make sure this is correct
        as: 'Resource',  // Ensure this alias matches what you use in the query
      });
    }
  }
  ResourceType.init({
    resourceTypeName: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'ResourceType',
  });
  return ResourceType;
};