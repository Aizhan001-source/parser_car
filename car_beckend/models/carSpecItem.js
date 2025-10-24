export default (sequelize, DataTypes) => {
    const CarSpecItem = sequelize.define("CarSpecItem", {
      key: DataTypes.STRING,
      value: DataTypes.STRING
    });
    CarSpecItem.associate = (models) => {
      CarSpecItem.belongsTo(models.CarSpecGroup, { foreignKey: "group_id" });
    };
    return CarSpecItem;
  };
  