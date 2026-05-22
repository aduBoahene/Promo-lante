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
    await queryInterface.addColumn('Bookings', 'user_id', {
      type: Sequelize.INTEGER,
      references: {
        model: 'Users', // Name of the referenced table
        key: 'id',      // Key in the referenced table
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    await queryInterface.addColumn('Bookings', 'expert_id', {
      type: Sequelize.INTEGER,
      references: {
        model: 'Users', // Name of the referenced table
        key: 'id',      // Key in the referenced table
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('Bookings', 'user_id');
    await queryInterface.removeColumn('Bookings', 'expert_id');

  }
};
