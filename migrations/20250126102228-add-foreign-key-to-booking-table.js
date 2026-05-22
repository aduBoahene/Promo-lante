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
    await queryInterface.addColumn('Bookings', 'status_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Statuses', // the target model you are referencing
        key: 'id',      // the column you are referencing
      },
      onUpdate: 'CASCADE',  // Action when the referenced model is updated
      onDelete: 'SET NULL', // Action when the referenced model is deleted
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('Bookings', 'status_id');

  }
};
