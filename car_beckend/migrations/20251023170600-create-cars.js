'use strict';
export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('Cars', {
    id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
    brand_id: { type: Sequelize.INTEGER, references: { model: 'Brands', key: 'id' }, onDelete: 'CASCADE' },
    model_id: { type: Sequelize.INTEGER, references: { model: 'Models', key: 'id' }, onDelete: 'CASCADE' },
    city_id: { type: Sequelize.INTEGER, references: { model: 'Cities', key: 'id' } },
    source_id: { type: Sequelize.INTEGER, references: { model: 'Sources', key: 'id' } },
    price: Sequelize.STRING,
    year: Sequelize.STRING,
    generation: Sequelize.STRING,
    body: Sequelize.STRING,
    engine: Sequelize.STRING,
    transmission: Sequelize.STRING,
    drive: Sequelize.STRING,
    steering: Sequelize.STRING,
    color: Sequelize.STRING,
    customs: Sequelize.STRING,
    options: Sequelize.STRING,
    main_image: Sequelize.STRING,
    url: Sequelize.STRING,
    createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
    updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') }
  });
}
export async function down(queryInterface) {
  await queryInterface.dropTable('Cars');
}
