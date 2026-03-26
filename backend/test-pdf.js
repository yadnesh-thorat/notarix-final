require("dotenv").config();
const { uploadToCloudinary } = require("./test-upload");
const { getFileBuffer } = require("./utils/cloud");
const fs = require("fs");

async function run() {
    try {
        // create a dummy pdf buffer
        const buffer = Buffer.from("%PDF-1.4\n1 0 obj\n<<\n/Title (Dummy PDF)\n>>\nendobj\n");
        console.log("Uploading...");
        const res = await uploadToCloudinary(buffer, "test_docs");
        console.log("Uploaded URL:", res.secure_url);

        console.log("Testing download...");
        const dlBuffer = await getFileBuffer(res.secure_url);
        console.log("Download success, length:", dlBuffer.length);
    } catch (err) {
        if (err.response) {
            console.error("Download error:", err.response.status, err.response.headers['x-cld-error']);
        } else {
            console.error("Error:", err);
        }
    }
}
run();
