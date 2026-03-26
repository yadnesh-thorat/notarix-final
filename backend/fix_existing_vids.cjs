const mongoose = require("mongoose");
const { nanoid } = require("nanoid");
require("dotenv").config();

// Define schema locally to avoid import issues
const StudentDocSchema = new mongoose.Schema({
    verificationId: String,
    status: String
});
const StudentDoc = mongoose.model("StudentDocFix", StudentDocSchema, "studentdocs");

async function fix() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected to DB...");

        const docs = await StudentDoc.find({ status: "approved", verificationId: { $exists: false } });
        console.log(`Found ${docs.length} approved documents without IDs.`);

        for (const doc of docs) {
            const vid = "VR" + nanoid(10).toUpperCase();
            await StudentDoc.updateOne({ _id: doc._id }, { $set: { verificationId: vid } });
            console.log(`Assigned ${vid} to ${doc._id}`);
        }

        console.log("\n✅ Done! Your existing approved documents now have Verification IDs.");
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

fix();
