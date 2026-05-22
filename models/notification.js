'use strict';
const {
  Model,
  INTEGER
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Notification extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Notification.belongsTo(models.NotificationType, {
        foreignKey: 'notification_type_id',  // Make sure this is correct
        as: 'NotificationType',  // Ensure this alias matches what you use in the query
      });
      Notification.belongsTo(models.User, {
        foreignKey: 'user_id',  // Make sure this is correct
        as: 'User',  // Ensure this alias matches what you use in the query
      });
    }
  }
  Notification.init({
    notificationTitle: DataTypes.STRING,
    notificationMessage: DataTypes.STRING,
    notification_type_id: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Notification',
  });
  return Notification;
};
