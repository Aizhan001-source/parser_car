'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('CarSpecGroups', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER
    },
    title: {
      type: Sequelize.STRING
    },
    car_id: {
      type: Sequelize.INTEGER,
      references: { model: 'Cars', key: 'id' },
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
  await queryInterface.dropTable('CarSpecGroups');
}
