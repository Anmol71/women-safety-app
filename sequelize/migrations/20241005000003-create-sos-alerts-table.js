'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      `CREATE TYPE "enum_sos_alerts_status" AS ENUM('ACTIVE', 'RESOLVED')`,
    );

    await queryInterface.createTable('sos_alerts', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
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
      status: {
        type: Sequelize.ENUM('ACTIVE', 'RESOLVED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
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

    await queryInterface.addIndex('sos_alerts', ['user_id'], {
      name: 'idx_sos_alerts_user_id',
    });
    await queryInterface.addIndex('sos_alerts', ['status'], {
      name: 'idx_sos_alerts_status',
    });
    await queryInterface.addIndex('sos_alerts', ['created_at'], {
      name: 'idx_sos_alerts_created_at',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('sos_alerts');
    await queryInterface.sequelize.query(
      `DROP TYPE IF EXISTS "enum_sos_alerts_status"`,
    );
  },
};
