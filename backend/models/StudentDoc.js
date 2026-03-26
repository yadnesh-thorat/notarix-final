const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const User = require("./User");

const StudentDoc = sequelize.define("StudentDoc", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  filename: { type: DataTypes.STRING },
  fileHash: { type: DataTypes.STRING },
  student: {
    type: DataTypes.UUID,
    references: {
      model: User,
      key: 'id'
    }
  },
  studentName: { type: DataTypes.STRING },
  department: { type: DataTypes.STRING },
  year: { type: DataTypes.STRING },
  docType: { type: DataTypes.STRING },
  status: { type: DataTypes.STRING, defaultValue: "pending" },
  similarity: { type: DataTypes.FLOAT, defaultValue: 0 },
  rejectionReason: { type: DataTypes.TEXT },
  verificationId: { type: DataTypes.STRING, unique: true },
  aiInsights: { type: DataTypes.TEXT }
}, {
  timestamps: true
});

StudentDoc.belongsTo(User, { foreignKey: 'student', as: 'studentDetails' });

module.exports = StudentDoc;
