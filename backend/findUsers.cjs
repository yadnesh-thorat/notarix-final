const mongoose = require("mongoose");
require("dotenv").config();

async function findUsers() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected to DB");

        // Define a simple schema to fetch users
        const UserSchema = new mongoose.Schema({
            email: String,
            role: String,
            name: String
        }, { collection: 'users' });

        const User = mongoose.model('UserTemp', UserSchema);

        const users = await User.find({});
        console.log("--- EXISTING USERS ---");
        users.forEach(u => {
            console.log(`Email: ${u.email} | Role: ${u.role} | Name: ${u.name}`);
        });

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

findUsers();
