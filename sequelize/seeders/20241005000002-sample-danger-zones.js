'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('danger_zones', [
      {
        id: '00000000-0000-0000-0000-000000000010',
        reported_by: '00000000-0000-0000-0000-000000000001',
        latitude: 28.6304,
        longitude: 77.2177,
        address: 'Connaught Place, New Delhi',
        description: 'Poorly lit streets after midnight with limited visibility. Multiple incidents reported.',
        severity: 'HIGH',
        upvotes: 12,
        status: 'APPROVED',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: '00000000-0000-0000-0000-000000000011',
        reported_by: '00000000-0000-0000-0000-000000000001',
        latitude: 19.076,
        longitude: 72.8777,
        address: 'Dharavi, Mumbai',
        description: 'Narrow lanes with poor street lighting. Caution advised when walking alone at night.',
        severity: 'MEDIUM',
        upvotes: 5,
        status: 'APPROVED',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: '00000000-0000-0000-0000-000000000012',
        reported_by: '00000000-0000-0000-0000-000000000001',
        latitude: 12.9716,
        longitude: 77.5946,
        address: 'Majestic Bus Stand, Bengaluru',
        description: 'Crowded area with frequent reports of theft and harassment during evening hours.',
        severity: 'MEDIUM',
        upvotes: 8,
        status: 'APPROVED',
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('danger_zones', {
      reported_by: '00000000-0000-0000-0000-000000000001',
    });
  },
};
