'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Availabilities', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      availabile_date: {
        type: Sequelize.DATE
      },
      available_time: {
        type: Sequelize.TIME,
        allowNull: true, // Set to false if it's required
      },
      isAvailable: {
        type: Sequelize.BOOLEAN,
        allowNull: true, // Set to false if it's required
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Availabilities');
  }
};