'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Status extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Status.hasMany(models.Booking, {
        foreignKey: 'status_id',  // Make sure this is correct
        as: 'Status',  // Ensure this alias matches what you use in the query
      });
    }
  }
  Status.init({
    statusname: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Status',
  });
  return Status;
};