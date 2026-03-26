const mongoose = require("mongoose");
require("dotenv").config();

async function check() {
    await mongoose.connect(process.env.MONGO_URL);
    const users = await mongoose.connection.db.collection('studentdocs').find({}).toArray();
    console.log(JSON.stringify(users.map(u => ({
        filename: u.filename,
        status: u.status,
        vid: u.verificationId
    })), null, 2));
    process.exit(0);
}
check();
