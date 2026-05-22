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
    await queryInterface.addColumn('Resources', 'user_id', {
      type: Sequelize.INTEGER,
      allowNull: false, // Set to true if the foreign key is optional
      references: {
        model: 'Users', // Name of the target table
        key: 'id', // Key in the target table being referenced
      },
      onUpdate: 'CASCADE', // Actions for updates
      onDelete: 'SET NULL', // Actions for deletions (can also use 'CASCADE' or 'RESTRICT')
    });

    await queryInterface.addColumn('Resources', 'resource_type_id', {
      type: Sequelize.INTEGER,
      allowNull: false, // Set to true if the foreign key is optional
      references: {
        model: 'ResourceTypes', // Name of the target table
        key: 'id', // Key in the target table being referenced
      },
      onUpdate: 'CASCADE', // Actions for updates
      onDelete: 'SET NULL', // Actions for deletions (can also use 'CASCADE' or 'RESTRICT')
    });
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('Resources', 'user_id');
    await queryInterface.removeColumn('Resources', 'resource_type_id');
  }
};
