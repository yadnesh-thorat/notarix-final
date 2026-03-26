const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/notarix", {
  dialect: "postgres",
  logging: false, // Disable logging to keep console output clean
});

const connectDB = async () => {
  try {
    console.log("Connecting to PostgreSQL...");
    await sequelize.authenticate();
    console.log("✅ PostgreSQL Connected");

    // Sync models after loading them
    require("../models/User");
    require("../models/StudentDoc");
    require("../models/OriginalDoc");
    require("../models/Notification");

    await sequelize.sync({ alter: true });
    console.log("✅ Models Synced");
  } catch (err) {
    console.error("❌ PostgreSQL Connection Error:", err.message);
  }
};

module.exports = { sequelize, connectDB };
