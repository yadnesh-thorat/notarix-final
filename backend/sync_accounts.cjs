const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
require("dotenv").config();

async function clean() {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Connected to DB");

    const hashedPassword = await bcrypt.hash("password123", 10);

    const accounts = [
        { email: "admin@notarix.com", name: "Super Admin", role: "admin" },
        { email: "student@notarix.com", name: "Demo Student", role: "student" },
        { email: "company@notarix.com", name: "Demo Company", role: "company" }
    ];

    for (const acc of accounts) {
        await User.findOneAndUpdate(
            { email: acc.email },
            { name: acc.name, password: hashedPassword, role: acc.role },
            { upsert: true }
        );
        console.log(`Synced: ${acc.email}`);
    }

    console.log("\n✅ ALL ACCOUNTS READY");
    console.log("Password: password123");
    process.exit(0);
}

clean();
