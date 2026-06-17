const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/notarix", {
  dialect: "postgres",
  logging: false, // Disable logging to keep console output clean
});

const connectDB = async (retries = 5, delay = 3000) => {
  for (let i = 0; i < retries; i++) {
    try {
      console.log(`Connecting to PostgreSQL (Attempt ${i + 1}/${retries})...`);
      await sequelize.authenticate();
      console.log("✅ PostgreSQL Connected");

      // Sync models after loading them
      require("../models/User");
      require("../models/StudentDoc");
      require("../models/OriginalDoc");
      require("../models/Notification");
      require("../models/StudentInvite");

      await sequelize.sync({ alter: true });
      console.log("✅ Models Synced");
      return; // Success, exit function
    } catch (err) {
      console.error(`❌ PostgreSQL Connection Error (Attempt ${i + 1}/${retries}):`, err.message);
      if (i < retries - 1) {
        console.log(`Waiting ${delay / 1000} seconds before retrying...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        console.error("❌ All database connection attempts failed.");
      }
    }
  }
};

module.exports = { sequelize, connectDB };
