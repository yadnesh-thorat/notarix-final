const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
require("dotenv").config();

async function setup() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected to DB");

        const hashedPassword = await bcrypt.hash("password123", 10);

        // Setup Student
        await User.findOneAndUpdate(
            { email: "student@notarix.com" },
            { name: "Demo Student", password: hashedPassword, role: "student" },
            { upsert: true }
        );

        // Setup Company
        await User.findOneAndUpdate(
            { email: "company@notarix.com" },
            { name: "Demo Company", password: hashedPassword, role: "company" },
            { upsert: true }
        );

        console.log("SUCCESS: Student and Company accounts are ready.");
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

setup();
