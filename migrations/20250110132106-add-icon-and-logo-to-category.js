'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
    await queryInterface.addColumn('Categories', 'icon', {
      type: Sequelize.STRING,
      allowNull: true, // You can change this to false if you want to make it mandatory
    });
    await queryInterface.addColumn('Categories', 'logo', {
      type: Sequelize.STRING,
      allowNull: true, // You can change this to false if you want to make it mandatory
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('Categories', 'icon');
    await queryInterface.removeColumn('Categories', 'logo');

  }
};
