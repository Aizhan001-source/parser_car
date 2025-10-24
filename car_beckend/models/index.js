import { Sequelize, DataTypes } from "sequelize";
import RegionModel from "./regions.js";
import CityModel from "./cities.js";
import BrandModel from "./brands.js";
import ModelModel from "./models.js";
import CarModel from "./cars.js";
import SourceModel from "./source.js";
import PhotoModel from "./photo.js";
import CarSpecGroupModel from "./carSpecGroup.js";
import CarSpecItemModel from "./carSpecItem.js";
import OptionModel from "./option.js";

// Настройка подключения
const sequelize = new Sequelize("cars_db", "postgres", "password", {
  host: "localhost",
  dialect: "postgres",
  logging: false,
});

// Инициализация моделей
const Region = RegionModel(sequelize, DataTypes);
const City = CityModel(sequelize, DataTypes);
const Brand = BrandModel(sequelize, DataTypes);
const Model = ModelModel(sequelize, DataTypes);
const Car = CarModel(sequelize, DataTypes);
const Source = SourceModel(sequelize, DataTypes);
const Photo = PhotoModel(sequelize, DataTypes);
const CarSpecGroup = CarSpecGroupModel(sequelize, DataTypes);
const CarSpecItem = CarSpecItemModel(sequelize, DataTypes);
const Option = OptionModel(sequelize, DataTypes);

// Связи моделей

Region.hasMany(City, { foreignKey: "region_id" });
City.belongsTo(Region, { foreignKey: "region_id" });

Brand.hasMany(Model, { foreignKey: "brand_id" });
Model.belongsTo(Brand, { foreignKey: "brand_id" });

City.hasMany(Car, { foreignKey: "city_id" });
Car.belongsTo(City, { foreignKey: "city_id" });

Brand.hasMany(Car, { foreignKey: "brand_id" });
Car.belongsTo(Brand, { foreignKey: "brand_id" });

Model.hasMany(Car, { foreignKey: "model_id" });
Car.belongsTo(Model, { foreignKey: "model_id" });

Source.hasMany(Car, { foreignKey: "source_id" });
Car.belongsTo(Source, { foreignKey: "source_id" });

Car.hasMany(Photo, { foreignKey: "car_id", onDelete: "CASCADE" });
Photo.belongsTo(Car, { foreignKey: "car_id" });

Car.hasMany(CarSpecGroup, { foreignKey: "car_id", onDelete: "CASCADE" });
CarSpecGroup.belongsTo(Car, { foreignKey: "car_id" });

CarSpecGroup.hasMany(CarSpecItem, { foreignKey: "group_id", onDelete: "CASCADE" });
CarSpecItem.belongsTo(CarSpecGroup, { foreignKey: "group_id" });

Car.hasMany(Option, { foreignKey: "car_id", onDelete: "CASCADE" });
Option.belongsTo(Car, { foreignKey: "car_id" });

// Экспорт
export default {
  sequelize,
  Region,
  City,
  Brand,
  Model,
  Car,
  Source,
  Photo,
  CarSpecGroup,
  CarSpecItem,
  Option,
};
