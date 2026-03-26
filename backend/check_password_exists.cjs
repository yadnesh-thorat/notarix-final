const mongoose = require("mongoose");
require("dotenv").config();

async function check() {
    await mongoose.connect(process.env.MONGO_URL);
    const users = await mongoose.connection.db.collection('users').find({ email: "admin@notarix.com" }).toArray();
    console.log("Admin User:", users[0] ? { email: users[0].email, hasPassword: !!users[0].password } : "Not found");
    process.exit(0);
}
check();
