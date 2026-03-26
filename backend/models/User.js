const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const User = sequelize.define("User", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING },
  role: { type: DataTypes.STRING },
  institution: { type: DataTypes.STRING },
  studentIdStr: { type: DataTypes.STRING },
  enrollment: { type: DataTypes.STRING }
}, {
  timestamps: true
});

module.exports = User;
