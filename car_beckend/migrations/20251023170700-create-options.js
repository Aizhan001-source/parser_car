'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('Options', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false
    },
    value: {
      type: Sequelize.STRING,
      allowNull: true
    },
    car_id: {
      type: Sequelize.INTEGER,
      references: {
        model: 'Cars',
        key: 'id'
      },
      onDelete: 'CASCADE',
      allowNull: false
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
  await queryInterface.dropTable('Options');
}
