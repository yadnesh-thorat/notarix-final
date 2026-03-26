require("dotenv").config();
const { uploadToCloudinary, getFileBuffer } = require("./utils/cloud");
const comparePdf = require("./utils/comparePdf");
const fs = require("fs");

async function run() {
    try {
        const filePath = "c:/Users/yadne/Downloads/Project Changes/Notarix/backend/uploads/original/1772210564886-Akshay Chandure Resume.pdf";
        if (fs.existsSync(filePath)) {
            console.log("Found local test PDF");
            const b = fs.readFileSync(filePath);
            const urlRes = await uploadToCloudinary(b, "test_compare");
            console.log("Uploaded Cloudinary URL:", urlRes.secure_url);

            console.log("Running comparePDF...");
            const sim = await comparePdf(urlRes.secure_url, urlRes.secure_url);
            console.log("Similarity:", sim);
        } else {
            console.log("Local PDF not found.");
        }
    } catch (err) {
        console.error("Error:", err);
    }
}
run();
