'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Category extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Category.hasMany(models.User, {
        foreignKey: 'category_id',  // Make sure this matches the foreign key in the User model
        as: 'Users',  // Ensure this alias matches what you use in the query
      });
    }
  }
  Category.init({
    categoryName: DataTypes.STRING,
    icon:DataTypes.STRING,
    logo:DataTypes.STRING,
    description: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Category',
  });
  return Category;
};