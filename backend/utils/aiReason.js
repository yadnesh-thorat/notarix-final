const Groq = require("groq-sdk");
const fs = require("fs");
const path = require("path");

const pdf = require("pdf-parse");
require("dotenv").config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Removed old cloud dependency, moved into extractText.js

const extractText = require("./extractText");


async function getAIRejectionReason(studentPath, originalPath) {
    try {
        if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY.includes("YOUR_GROQ_API_KEY")) {
            return "AI feedback unavailable (Groq API Key is missing or using placeholder in .env).";
        }


        const studentText = await extractText(studentPath);
        const originalText = await extractText(originalPath);

        // Optional: Pre-prompt mismatch detection
        let contextPrefix = "";
        if (!studentText || studentText.length < 50) {
            contextPrefix = "🚫 WARNING: The submitted document appears to be empty or unreadable.\n\n";
        }


        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are an academic document verification assistant. You compare a student's submitted document with an original master copy and explain rejection reasons."
                },
                {
                    role: "user",
                    content: `
                    OBJECTIVE: You are an elite Document Forensics Expert. Compare the STUDENT'S SUBMITTED DOCUMENT against the OFFICIAL MASTER COPY for discrepancies.
                    
                    --- OFFICIAL MASTER TEXT ---
                    ${originalText.substring(0, 5000)}
                    
                    --- STUDENT SUBMISSION TEXT ---
                    ${studentText.substring(0, 5000)}
                    
                    --- INSTRUCTIONS ---
                    1. START your response with the bold header: "🚫 DOCUMENT CONTENT MISMATCH DETECTED"
                    2. Explain exactly what is different between the Student Submission and the Master Copy.
                    3. List specific missing elements (seals, signatures, specific grade values, or header text).
                    4. Provide a professional forensic summary in bullet points.
                    `

                }

            ],
            model: "llama-3.3-70b-versatile",
        });

        return contextPrefix + (completion.choices[0]?.message?.content || "No reason generated.");
    } catch (err) {

        console.error("GROQ AI ERROR:", err);
        return "Automatic similarity analysis failed to generate a detailed reason. Please contact administration.";
    }
}

async function getAIDocInsights(studentPath) {
    try {
        if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY.includes("YOUR_GROQ_API_KEY")) {
            return "AI analysis failed: Please provide a valid GROQ_API_KEY in your backend .env file.";
        }


        const text = await extractText(studentPath);

        if (!text || text.trim().length === 0) {
            return "SUMMARY: No legible text could be extracted from this document.\nOBSERVATIONS: This document appears to be a pure image or scan that the system could not parse. Please ensure the document is high-quality and not blurry.\nRISK LEVEL: 100%";
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are an AI Document Fraud Auditor. Analyze the provided text for inconsistencies, summary of credentials, and authenticity risk."
                },
                {
                    role: "user",
                    content: `
                    Analyze this document text and provide:
                    1. A 1-sentence SUMMARY of the document.
                    2. POTENTIAL RED FLAGS (e.g., inconsistent dates, unusual formatting mentions).
                    3. A RISK SCORE (0-100%).
                    
                    DOCUMENT TEXT:
                    ${text.substring(0, 5000)}
                    
                    Format your response JSON-style (but as plain text):
                    Summary: [text]
                    Observations: [bullet points]
                    Risk Level: [Percentage]%
                    `
                }
            ],
            model: "llama-3.3-70b-versatile",
        });

        return completion.choices[0]?.message?.content || "Analysis unavailable.";

    } catch (err) {
        console.error("INSIGHT ERROR:", err);
        return "AI analysis failed for this document.";
    }
}

module.exports = { getAIRejectionReason, getAIDocInsights };

