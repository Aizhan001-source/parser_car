export default (sequelize, DataTypes) => {
  const Region = sequelize.define("Region", {
    name: { type: DataTypes.STRING, allowNull: false },
    alias: { type: DataTypes.STRING, allowNull: true }
  });
  Region.associate = (models) => {
    Region.hasMany(models.City, { foreignKey: "region_id" });
  };
  return Region;
};
