'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Availability extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Availability.belongsTo(models.User, {
        foreignKey: 'user_id',  // Make sure this is correct
        as: 'User',  // Ensure this alias matches what you use in the query
      });
     
      // Availability.hasMany(models.Pricing, {
      //   foreignKey: 'availability_id',  // Make sure this matches the foreign key in the User model
      //   as: 'Pricing',  // Ensure this alias matches what you use in the query
      // });

    }
  }
  Availability.init({
    availabile_date: DataTypes.STRING,
    available_time: DataTypes.STRING,
    user_id: DataTypes.INTEGER,
    isAvailable: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'Availability',
  });
  return Availability;
};