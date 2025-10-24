'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('CarSpecItems', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER
    },
    key: {
      type: Sequelize.STRING
    },
    value: {
      type: Sequelize.STRING
    },
    group_id: {
      type: Sequelize.INTEGER,
      references: { model: 'CarSpecGroups', key: 'id' },
      onDelete: 'CASCADE',
      allowNull: true
    },
    createdAt: {
      allowNull: false,
      type: Sequelize.DATE,
      defaultValue: Sequelize.fn('NOW')
    },
    updatedAt: {
      allowNull: false,
      type: Sequelize.DATE,
      defaultValue: Sequelize.fn('NOW')
    }
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable('CarSpecItems');
}
