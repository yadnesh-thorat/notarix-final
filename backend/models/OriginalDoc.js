const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const OriginalDoc = sequelize.define("OriginalDoc", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  filename: { type: DataTypes.STRING },
  hash: { type: DataTypes.STRING },
  department: { type: DataTypes.STRING },
  year: { type: DataTypes.STRING },
  docType: { type: DataTypes.STRING },
  blockchainTx: { type: DataTypes.STRING }
}, {
  timestamps: true
});

module.exports = OriginalDoc;
