'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      `CREATE TYPE "enum_users_role" AS ENUM('USER', 'ADMIN')`,
    );

    await queryInterface.addColumn('users', 'phone', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'role', {
      type: Sequelize.ENUM('USER', 'ADMIN'),
      allowNull: false,
      defaultValue: 'USER',
    });

    await queryInterface.addColumn('users', 'profile_photo', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'is_verified', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    await queryInterface.addColumn('users', 'is_blocked', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'phone');
    await queryInterface.removeColumn('users', 'role');
    await queryInterface.removeColumn('users', 'profile_photo');
    await queryInterface.removeColumn('users', 'is_verified');
    await queryInterface.removeColumn('users', 'is_blocked');
    await queryInterface.sequelize.query(
      `DROP TYPE IF EXISTS "enum_users_role"`,
    );
  },
};
