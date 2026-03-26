const { getAIRejectionReason } = require("./utils/aiReason");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

async function testGroq() {
    console.log("Testing Groq API Connection...");

    // Create dummy files for testing
    const testDir = path.join(__dirname, "temp_test");
    if (!fs.existsSync(testDir)) fs.mkdirSync(testDir);

    const studentPath = path.join(testDir, "student.txt");
    const originalPath = path.join(testDir, "original.txt");

    fs.writeFileSync(studentPath, "This is a student submission with some errors.");
    fs.writeFileSync(originalPath, "This is the original master document text.");

    try {
        const reason = await getAIRejectionReason(studentPath, originalPath);
        console.log("\n--- GROQ RESPONSE ---");
        console.log(reason);
        console.log("----------------------\n");

        if (reason && !reason.includes("missing") && !reason.includes("failed")) {
            console.log("✅ GROQ API IS WORKING!");
        } else {
            console.log("❌ GROQ API RETURNED AN ERROR OR FALLBACK.");
        }
    } catch (err) {
        console.error("❌ TEST FAILED:", err.message);
    } finally {
        // Cleanup
        if (fs.existsSync(studentPath)) fs.unlinkSync(studentPath);
        if (fs.existsSync(originalPath)) fs.unlinkSync(originalPath);
        if (fs.existsSync(testDir)) fs.rmdirSync(testDir);
    }
}

testGroq();
