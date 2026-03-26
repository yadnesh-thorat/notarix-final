require("dotenv").config();
const { sequelize } = require("./config/db");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function seedData() {
    try {
        await sequelize.authenticate();
        await sequelize.sync();

        console.log("Connected to PostgreSQL DB");

        const users = [
            { email: "admin@notarix.com", password: "password123", role: "admin", name: "Admin User" },
            { email: "student@notarix.com", password: "password123", role: "student", name: "Test Student" },
            { email: "company@notarix.com", password: "password123", role: "company", name: "Test Company" },
        ];

        for (let u of users) {
            const exists = await User.findOne({ where: { email: u.email } });
            if (!exists) {
                const hashedPassword = await bcrypt.hash(u.password, 10);
                await User.create({
                    name: u.name,
                    email: u.email,
                    password: hashedPassword,
                    role: u.role
                });
                console.log(`✅ Created ${u.role}: ${u.email} / password123`);
            } else {
                console.log(`ℹ️ User ${u.email} already exists.`);
            }
        }

        console.log("Seeding complete!");
        process.exit(0);
    } catch (err) {
        console.error("Seeding error:", err);
        process.exit(1);
    }
}

seedData();
