'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('userss', { id: Sequelize.INTEGER });
     */

    await queryInterface.addColumn('Users', 'phone_number', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('Users', 'title', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('Users', 'bio', {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.addColumn('Users', 'specializations', {
      type: Sequelize.ARRAY(Sequelize.STRING), // Array of strings
      allowNull: true,
    });

    await queryInterface.addColumn('Users', 'experience_years', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addColumn('Users', 'is_verified', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    await queryInterface.addColumn('Users', 'profile_picture', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('Users', 'linkedin_url', {
      type: Sequelize.STRING,
      allowNull: true,
    });
   

  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('userss');
     */
    await queryInterface.removeColumn('Users', 'phone_number');
    await queryInterface.removeColumn('Users', 'title');
    await queryInterface.removeColumn('Users', 'bio');
    await queryInterface.removeColumn('Users', 'specializations');
    await queryInterface.removeColumn('Users', 'experience_years');
    await queryInterface.removeColumn('Users', 'is_verified');
    await queryInterface.removeColumn('Users', 'profile_picture');
    await queryInterface.removeColumn('Users', 'linkedin_url');

  }
};
