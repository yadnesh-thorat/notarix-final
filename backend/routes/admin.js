const router = require("express").Router();
const multer = require("multer");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const auth = require("./authMiddleware");
const StudentDoc = require("../models/StudentDoc");
const OriginalDoc = require("../models/OriginalDoc");
const contract = require("../config/blockchain");
const { getAIRejectionReason, getAIDocInsights } = require("../utils/aiReason");
const { nanoid } = require("nanoid");

const User = require("../models/User");

// @route GET /api/admin/companies
router.get("/companies", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Only admin allowed" });
    const companies = await User.findAll({ where: { role: "company" }, attributes: { exclude: ['password'] }, order: [['id', 'DESC']] });
    res.json(companies);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch companies" });
  }
});

// @route GET /api/admin/stats
router.get("/stats", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Only admin allowed" });

    const totalOriginals = await OriginalDoc.count();
    const approved = await StudentDoc.count({ where: { status: "approved" } });
    const rejected = await StudentDoc.count({ where: { status: "rejected" } });
    const pending = await StudentDoc.count({ where: { status: "pending" } });

    const docs = await StudentDoc.findAll({ attributes: ['similarity', 'status'] });
    let totalRisk = 0;
    let riskCount = 0;

    // Quick heuristic for "Risk" average simply inverse of similarity of non-pending or just avg similarity of rejected docs
    docs.filter(d => d.status === "rejected").forEach(d => {
      totalRisk += (100 - (d.similarity || 0));
      riskCount++;
    });

    const avgRisk = riskCount > 0 ? Math.round(totalRisk / riskCount) : 0;

    // Fraud rate
    const totalProcessed = approved + rejected;
    const fraudRate = totalProcessed > 0 ? Math.round((rejected / totalProcessed) * 100) : 0;

    res.json({
      totalSecured: approved,
      fraudRate: fraudRate,
      avgRiskScore: avgRisk,
      pendingQueue: pending,
      registryCount: totalOriginals
    });

  } catch (err) {
    res.status(500).json({ error: "Stats failed" });
  }
});



const { uploadToCloudinary, getFileBuffer } = require("../utils/cloud");

const storage = multer.memoryStorage();
const upload = multer({ storage });

/* ======================================================
   =============== ORIGINAL DOCUMENT SECTION ==============
   ====================================================== */

// ================= UPLOAD ORIGINAL =================
router.post("/upload-original", auth, upload.single("file"), async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin allowed" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // ✅ FILE CONTENT HASH
    const buffer = req.file.buffer;
    const hash = crypto.createHash("sha256").update(buffer).digest("hex");

    // ✅ UPLOAD TO CLOUD
    const cloudRes = await uploadToCloudinary(buffer, "original_docs");
    const secureUrl = cloudRes.secure_url;

    // ✅ BLOCKCHAIN SAFE CALL (DO NOT BLOCK DB SAVE)
    let txHash = null;

    try {
      const tx = await contract.addDocument(secureUrl, hash);
      await tx.wait();
      txHash = tx.hash;
      console.log("Blockchain stored:", txHash);
    } catch (blockErr) {
      console.log("⚠ Blockchain failed, continuing DB save");
    }

    // ✅ ALWAYS SAVE IN DB
    const doc = await OriginalDoc.create({
      filename: secureUrl, // Storing remote URL
      hash,
      department: req.body.department?.trim(),
      year: req.body.year?.trim(),
      docType: req.body.docType?.trim(),
      blockchainTx: txHash
    });

    res.json({
      message: "Original document uploaded",
      document: doc
    });

  } catch (err) {
    console.error("ORIGINAL UPLOAD ERROR:", err);
    res.status(500).json({ error: "Upload failed" });
  }
});

// ================= LIST ORIGINAL =================
router.get("/original-list", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin allowed" });
    }

    const docs = await OriginalDoc.findAll({ where: req.query, order: [['createdAt', 'DESC']] });
    res.json(docs);

  } catch (err) {
    console.error("ORIGINAL LIST ERROR:", err);
    res.status(500).json({ error: "Failed to fetch originals" });
  }
});

// ================= PREVIEW ORIGINAL =================
router.get("/original-preview/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Only admin allowed" });

    const doc = await OriginalDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });

    let buffer;
    if (doc.filename.startsWith("http")) {
      buffer = await getFileBuffer(doc.filename);
    } else {
      const filePath = path.join(__dirname, "..", "uploads", "original", doc.filename);
      if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File not found" });
      buffer = fs.readFileSync(filePath);
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="original.pdf"');
    res.send(buffer);
  } catch (err) {
    console.error("ORIGINAL PREVIEW ERROR:", err);
    res.status(500).json({ error: "Preview failed" });
  }
});

// ================= DELETE ORIGINAL =================
router.delete("/original/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin allowed" });
    }

    const doc = await OriginalDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });

    await doc.destroy();

    res.json({ message: "Original document deleted" });

  } catch (err) {
    console.error("DELETE ORIGINAL ERROR:", err);
    res.status(500).json({ error: "Delete failed" });
  }
});

/* ======================================================
   =============== STUDENT DOCUMENT SECTION ===============
   ====================================================== */

// ================= GET ALL PENDING STUDENT DOCS =================
router.get("/pending", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin allowed" });
    }

    const filter = { status: "pending", ...req.query };
    const docs = await StudentDoc.findAll({ where: filter, order: [['createdAt', 'DESC']] });

    res.json(docs);

  } catch (err) {
    console.error("PENDING LIST ERROR:", err);
    res.status(500).json({ error: "Failed to fetch pending docs" });
  }
});

// ================= DOWNLOAD STUDENT DOC =================
router.get("/download/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin allowed" });
    }

    const doc = await StudentDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "File not found" });

    // Download from Cloudinary or local file
    let buffer;
    if (doc.filename.startsWith("http")) {
      buffer = await getFileBuffer(doc.filename);
    } else {
      const filePath = path.join(__dirname, "..", "uploads", "student", doc.filename);
      if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File not found" });
      buffer = fs.readFileSync(filePath);
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${doc.studentName || 'Document'}.pdf"`);
    res.send(buffer);

  } catch (err) {
    console.error("DOWNLOAD ERROR:", err);
    res.status(500).json({ error: "Download failed" });
  }
});

// ================= APPROVE STUDENT DOC =================
router.post("/approve/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin allowed" });
    }

    const doc = await StudentDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "Document not found" });

    doc.status = "approved";
    if (!doc.verificationId) {
      doc.verificationId = "VR" + nanoid(10).toUpperCase();
    }
    await doc.save();

    res.json({ message: "Document approved and notarized", document: doc });


  } catch (err) {
    console.error("APPROVE ERROR:", err);
    res.status(500).json({ error: "Approve failed" });
  }
});

// ================= REJECT STUDENT DOC =================
router.post("/reject/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin allowed" });
    }

    const doc = await StudentDoc.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Document not found" });

    doc.status = "rejected";

    // ✅ GENERATE AI REJECTION REASON
    const original = await OriginalDoc.findOne({
      where: {
        department: doc.department,
        year: doc.year,
        docType: doc.docType
      }
    });

    if (original) {
      const reason = await getAIRejectionReason(doc.filename, original.filename);
      doc.rejectionReason = reason;
    } else {
      doc.rejectionReason = "No matching original document found for comparison.";
    }

    await doc.save();

    res.json({ message: "Document rejected with AI analysis", document: doc });

  } catch (err) {
    console.error("REJECT ERROR:", err);
    res.status(500).json({ error: "Reject failed" });
  }
});


// ================= DELETE STUDENT DOC =================
router.delete("/delete-student/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin allowed" });
    }

    const doc = await StudentDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "Document not found" });

    await doc.destroy();

    res.json({ message: "Student document deleted successfully" });

  } catch (err) {
    console.error("DELETE STUDENT ERROR:", err);
    res.status(500).json({ error: "Delete failed" });
  }
});

// @route GET /api/admin/insights/:id
// @desc Get AI-powered fraud & document insights
router.get("/insights/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Only admin allowed" });

    const doc = await StudentDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "Doc not found" });

    // Return cached insights ONLY if they don't look like an error message
    if (doc.aiInsights && !doc.aiInsights.includes("AI analysis failed") && !doc.aiInsights.includes("API Key is missing")) {
      return res.json({ insights: doc.aiInsights });
    }


    const insights = await getAIDocInsights(doc.filename);

    doc.aiInsights = insights;
    await doc.save();

    res.json({ insights });
  } catch (err) {
    res.status(500).json({ error: "AI Insight analysis failed" });
  }
});

module.exports = router;

