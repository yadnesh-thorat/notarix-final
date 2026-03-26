const mongoose = require("mongoose");
const { getAIRejectionReason } = require("./utils/aiReason");
require("dotenv").config();

async function manualFix() {
    await mongoose.connect(process.env.MONGO_URL);

    const studentFile = "c:/Users/yadne/Downloads/Project Changes/Notarix/backend/uploads/student/1771828274458-Akshay Chandure Resume.pdf";
    const originalFile = "c:/Users/yadne/Downloads/Project Changes/Notarix/backend/uploads/original/1769937517017-226.pdf";

    console.log("Generating Forensic Report...");
    const reason = await getAIRejectionReason(studentFile, originalFile);

    await mongoose.connection.db.collection('studentdocs').updateOne(
        { filename: "1771828274458-Akshay Chandure Resume.pdf" },
        { $set: { rejectionReason: reason } }
    );

    console.log("\n--- AI RESPONSE ---");
    console.log(reason);
    process.exit(0);
}

manualFix();
