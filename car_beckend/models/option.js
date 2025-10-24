// models/option.js
export default (sequelize, DataTypes) => {
    const Option = sequelize.define("Option", {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      value: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    });
  
    Option.associate = (models) => {
      Option.belongsTo(models.Car, { foreignKey: "car_id" });
    };
  
    return Option;
  };
  