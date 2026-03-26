const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

async function createFreshUser() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected to DB");

        // Define schema
        const UserSchema = new mongoose.Schema({
            name: String,
            email: String,
            password: String,
            role: String
        }, { collection: 'users' });

        const User = mongoose.model('UserFresh', UserSchema);

        // Delete if exists
        await User.deleteOne({ email: "testuser@example.com" });

        const hashedPassword = await bcrypt.hash("password123", 10);

        await User.create({
            name: "Test User",
            email: "testuser@example.com",
            password: hashedPassword,
            role: "admin"
        });

        console.log("SUCCESS: Created testuser@example.com with password password123 and role admin");

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

createFreshUser();
