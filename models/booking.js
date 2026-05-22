'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Booking extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Booking.belongsTo(models.User, {
        foreignKey: 'user_id',  // Make sure this is correct
        as: 'User',  // Ensure this alias matches what you use in the query
      });

      Booking.belongsTo(models.User, {
        foreignKey: 'expert_id',  // Make sure this is correct
        as: 'Expert',  // Ensure this alias matches what you use in the query
      });

      Booking.belongsTo(models.Status, {
        foreignKey: 'status_id',  // Make sure this is correct
        as: 'Status',  // Ensure this alias matches what you use in the query
      });
    }
  }
  Booking.init({
    meetingDate: DataTypes.STRING,
    meetingTime: DataTypes.STRING,
    duration: DataTypes.STRING,
    amount: DataTypes.STRING,
    user_id:DataTypes.INTEGER,
    expert_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'Booking',
  });
  return Booking;
};