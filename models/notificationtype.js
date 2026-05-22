'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class NotificationType extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here

      NotificationType.hasMany(models.Notification, {
        foreignKey: 'notification_type_id',  // Make sure this is correct
        as: 'Notification',  // Ensure this alias matches what you use in the query
      });
    }
  }
  NotificationType.init({
    notificationTypeName: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'NotificationType',
  });
  return NotificationType;
};
