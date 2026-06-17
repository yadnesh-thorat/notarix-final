const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const StudentInvite = sequelize.define("StudentInvite", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  studentName: { type: DataTypes.STRING, allowNull: false },
  studentEmail: { type: DataTypes.STRING, allowNull: false },
  department: { type: DataTypes.STRING, allowNull: false },
  docType: { type: DataTypes.STRING, allowNull: false },
  companyId: { type: DataTypes.UUID, allowNull: false } // The company user who invited them
}, {
  timestamps: true
});

module.exports = StudentInvite;
