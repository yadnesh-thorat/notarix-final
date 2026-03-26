const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
require("dotenv").config();

async function reset() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected to DB");

        const hashedPassword = await bcrypt.hash("admin123", 10);

        // Update or Create
        const email = "admin@notarix.com";
        const user = await User.findOneAndUpdate(
            { email },
            {
                name: "Super Admin",
                password: hashedPassword,
                role: "admin"
            },
            { upsert: true, new: true }
        );

        console.log(`SUCCESS: User ${user.email} is ready with password: admin123`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

reset();
