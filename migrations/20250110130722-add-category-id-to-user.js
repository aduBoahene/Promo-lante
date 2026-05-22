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
    await queryInterface.addColumn('Users', 'category_id', {
      type: Sequelize.INTEGER,
      references: {
        model: 'Categories', // Name of the referenced table
        key: 'id',          // Column in the referenced table
      },
      onUpdate: 'CASCADE',   // What happens on update
      onDelete: 'SET NULL',  // What happens on delete
      allowNull: true,       // Allow null values
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('Users', 'category_id');
  }
};
