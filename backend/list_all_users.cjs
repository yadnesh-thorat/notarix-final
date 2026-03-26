const mongoose = require("mongoose");
require("dotenv").config();

async function check() {
    await mongoose.connect(process.env.MONGO_URL);
    const users = await mongoose.connection.db.collection('users').find({}).toArray();
    console.log(JSON.stringify(users.map(u => ({ email: u.email, role: u.role })), null, 2));
    process.exit(0);
}
check();
