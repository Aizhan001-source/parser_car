export default (sequelize, DataTypes) => {
    const CarSpecGroup = sequelize.define("CarSpecGroup", {
      title: DataTypes.STRING
    });
    CarSpecGroup.associate = (models) => {
      CarSpecGroup.belongsTo(models.Car, { foreignKey: "car_id" });
      CarSpecGroup.hasMany(models.CarSpecItem, { foreignKey: "group_id" });
    };
    return CarSpecGroup;
  };
  