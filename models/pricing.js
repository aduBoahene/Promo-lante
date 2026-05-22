'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Pricing extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Pricing.belongsTo(models.User, {
        foreignKey: 'user_id',  // Make sure this matches the foreign key in the User model
        as: 'Users',  // Ensure this alias matches what you use in the query
      });
    }
  }
  Pricing.init({
    duration: DataTypes.INTEGER,
    amount: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Pricing',
  });
  return Pricing;
};