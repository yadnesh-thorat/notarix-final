const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const axios = require("axios");
const FormData = require("form-data");
const { getFileBuffer } = require("./cloud");

async function performOCR(buffer) {
    try {
        console.log("PDF has little/no text, attempting OCR for images...");
        const form = new FormData();
        form.append("base64Image", "data:application/pdf;base64," + buffer.toString("base64"));
        form.append("filetype", "PDF");
        // Using Free OCR space API with helloworld key (or env if available)
        const apiKey = process.env.OCR_API_KEY || "helloworld";

        const res = await axios.post("https://api.ocr.space/parse/image", form, {
            headers: {
                "apikey": apiKey,
                ...form.getHeaders()
            }
        });

        if (res.data && res.data.ParsedResults && res.data.ParsedResults.length > 0) {
            let fullText = "";
            res.data.ParsedResults.forEach(page => {
                fullText += page.ParsedText + "\n";
            });
            console.log(`✅ OCR Success: Extracted ${fullText.length} characters.`);
            return fullText;
        } else {
            console.log("⚠️ OCR returned no results:", res.data);
        }
    } catch (err) {
        console.error("OCR Extraction failed:", err.message);
    }
    return "";
}

async function extractTextFast(filePathOrUrl) {
    try {
        let buffer;
        if (filePathOrUrl.startsWith("http")) {
            buffer = await getFileBuffer(filePathOrUrl);
        } else {
            let p = filePathOrUrl;
            if (!path.isAbsolute(p)) {
                const uploadsDir = path.join(__dirname, "..", "uploads");
                if (fs.existsSync(path.join(uploadsDir, "original", p))) {
                    p = path.join(uploadsDir, "original", p);
                } else if (fs.existsSync(path.join(uploadsDir, "student", p))) {
                    p = path.join(uploadsDir, "student", p);
                }
            }
            if (!fs.existsSync(p)) return "";
            buffer = fs.readFileSync(p);
        }

        const data = await pdfParse(buffer);
        let text = data.text || "";

        // If the parsed text is very short (e.g. just an image inside the PDF), fallback to OCR
        if (text.trim().length < 50) {
            const ocrText = await performOCR(buffer);
            if (ocrText && ocrText.trim().length > 0) {
                text = ocrText;
            }
        }

        return text;
    } catch (err) {
        console.error("Extraction pipeline failed:", err);
        return "";
    }
}

module.exports = extractTextFast;
