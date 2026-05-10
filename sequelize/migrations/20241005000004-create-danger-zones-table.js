'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      `CREATE TYPE "enum_danger_zones_severity" AS ENUM('LOW', 'MEDIUM', 'HIGH')`,
    );
    await queryInterface.sequelize.query(
      `CREATE TYPE "enum_danger_zones_status" AS ENUM('PENDING', 'APPROVED', 'REJECTED')`,
    );

    await queryInterface.createTable('danger_zones', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true,
        allowNull: false,
      },
      reported_by: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: false,
      },
      longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: false,
      },
      address: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      severity: {
        type: Sequelize.ENUM('LOW', 'MEDIUM', 'HIGH'),
        allowNull: false,
        defaultValue: 'MEDIUM',
      },
      upvotes: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: Sequelize.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex('danger_zones', ['status'], {
      name: 'idx_danger_zones_status',
    });
    await queryInterface.addIndex('danger_zones', ['reported_by'], {
      name: 'idx_danger_zones_reported_by',
    });
    await queryInterface.addIndex('danger_zones', ['created_at'], {
      name: 'idx_danger_zones_created_at',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('danger_zones');
    await queryInterface.sequelize.query(
      `DROP TYPE IF EXISTS "enum_danger_zones_severity"`,
    );
    await queryInterface.sequelize.query(
      `DROP TYPE IF EXISTS "enum_danger_zones_status"`,
    );
  },
};
