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
    await queryInterface.addColumn('Availabilities', 'user_id', {
      type: Sequelize.INTEGER, // Change the type based on your schema
      references: {
        model: 'Users', // The table the foreign key refers to
        key: 'id', // The column in the referenced table
      },
      onUpdate: 'CASCADE', // Optional: Define behavior on update
      onDelete: 'SET NULL', // Optional: Define behavior on delete
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('Availabilities', 'user_id');
  }
};
