const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

async function reset() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected to DB");

        const UserSchema = new mongoose.Schema({
            email: String,
            password: String
        }, { collection: 'users' });

        const User = mongoose.model('UserReset', UserSchema);

        const newPasswordHash = await bcrypt.hash("123456", 10);

        const emails = ["admin@test.com", "yadnesh@test.com", "infosys@company.com"];

        for (const email of emails) {
            const result = await User.updateOne({ email }, { password: newPasswordHash });
            console.log(`Updated ${email}: ${result.modifiedCount} matches`);
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

reset();
