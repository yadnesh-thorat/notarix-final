const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const User = require("./User");

const Notification = sequelize.define("Notification", {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    title: { type: DataTypes.STRING, allowNull: false },
    message: { type: DataTypes.STRING, allowNull: false },
    companyId: {
        type: DataTypes.UUID,
        references: {
            model: User,
            key: 'id'
        }
    },
    companyName: { type: DataTypes.STRING, allowNull: false }
}, {
    timestamps: true
});

module.exports = Notification;
