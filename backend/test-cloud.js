require("dotenv").config();
const { uploadToCloudinary } = require("./utils/cloud");

async function run() {
    try {
        const buffer = Buffer.from("test file content for cloud upload");
        const res = await uploadToCloudinary(buffer, "test_folder");
        console.log("Success:", res.secure_url);
    } catch (err) {
        console.error("Cloudinary error:", err.message || err);
    }
}
run();
