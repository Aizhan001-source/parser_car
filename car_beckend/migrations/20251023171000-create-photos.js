'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('Photos', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: Sequelize.INTEGER
    },
    url: {
      type: Sequelize.STRING,
      allowNull: true
    },
    car_id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'Cars',
        key: 'id'
      },
      onDelete: 'CASCADE'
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
  await queryInterface.dropTable('Photos');
}
