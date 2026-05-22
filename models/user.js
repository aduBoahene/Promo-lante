'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      User.belongsTo(models.Category, {
        foreignKey: 'category_id',  // Make sure this is correct
        as: 'Category',  // Ensure this alias matches what you use in the query
      });


      User.hasMany(models.Notification, {
        foreignKey: 'user_id',  // Make sure this is correct
        as: 'Notification',  // Ensure this alias matches what you use in the query
      });

      User.hasMany(models.Availability, {
        foreignKey: 'user_id',  // Make sure this is correct
        as: 'Availability',  // Ensure this alias matches what you use in the query
      });

      User.hasMany(models.Resource, {
        foreignKey: 'user_id',  // Make sure this is correct
        as: 'Resource',  // Ensure this alias matches what you use in the query
      });

      User.hasMany(models.Pricing, {
        foreignKey: 'user_id',  // Make sure this is correct
        as: 'Pricing',  // Ensure this alias matches what you use in the query
      });

      User.hasMany(models.Booking, {
        foreignKey: 'user_id',  // Make sure this is correct
        as: 'User',  // Ensure this alias matches what you use in the query
      });

      User.hasMany(models.Booking, {
        foreignKey: 'expert_id',  // Make sure this is correct
        as: 'Expert',  // Ensure this alias matches what you use in the query
      });
      
    }
  }
  User.init({
    firstname: DataTypes.STRING,
    lastname: DataTypes.STRING,
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    roles: {
      type: DataTypes.ARRAY(DataTypes.STRING), // Array of strings
      allowNull: true,
      defaultValue: ['regular'], // Optional: Set default value
    },
    phone_number: DataTypes.STRING,
    title: DataTypes.STRING,
    bio: DataTypes.TEXT,
    specializations: DataTypes.ARRAY(DataTypes.STRING), // Array of strings
    experience_years: DataTypes.INTEGER,
    is_verified: { type: DataTypes.BOOLEAN, defaultValue: false },
    profile_picture: DataTypes.STRING,
    linkedin_url: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};

