const router = require("express").Router();
const multer = require("multer");
const crypto = require("crypto");
const auth = require("./authMiddleware");
const StudentDoc = require("../models/StudentDoc");
const fs = require("fs");
const path = require("path");


const storage = multer.memoryStorage();
const upload = multer({ storage });

const comparePdf = require("../utils/comparePdf");
const OriginalDoc = require("../models/OriginalDoc");
const { uploadToCloudinary, getFileBuffer } = require("../utils/cloud");
const { PDFDocument, rgb } = require('pdf-lib');

router.post("/upload", upload.single("file"), auth, async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    if (req.user.role !== "student") return res.status(403).json({ error: "Only students allowed" });

    // ✅ ENTERPRISE HASH (FILE CONTENT)
    const buffer = req.file.buffer;
    const hash = crypto.createHash("sha256").update(buffer).digest("hex");

    // ✅ UPLOAD TO CLOUD
    const cloudRes = await uploadToCloudinary(buffer, "student_docs");
    const secureUrl = cloudRes.secure_url;

    // ✅ NO SIMILARITY CALCULATION DURING UPLOAD (Deferred to Verify)
    const { department, year, docType, studentName } = req.body;

    const doc = await StudentDoc.create({
      filename: secureUrl, // Store remote URL instead of local filename
      fileHash: hash,
      student: req.user.id,
      studentName: studentName?.trim(),
      department: department?.trim(),
      year: year?.trim(),
      docType: docType?.trim(),
      status: "pending",
      similarity: 0
    });

    res.json({ message: "Uploaded successfully", document: doc, similarity: 0 });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
});


router.get("/download/:id", auth, async (req, res) => {
  try {
    const doc = await StudentDoc.findOne({ where: { id: req.params.id, student: req.user.id } });
    if (!doc) return res.status(404).json({ error: "Document not found" });

    let buffer;
    if (doc.filename.startsWith("http")) {
      buffer = await getFileBuffer(doc.filename);
    } else {
      const filePath = path.join(__dirname, "..", "uploads", "student", doc.filename);
      if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File not found" });
      buffer = fs.readFileSync(filePath);
    }

    if (doc && doc.status === "approved" && doc.verificationId) {
      try {
        const pdfDoc = await PDFDocument.load(buffer);
        const pages = pdfDoc.getPages();
        const firstPage = pages[0];
        const { width, height } = firstPage.getSize();

        firstPage.drawText(`VERIFIED BY NOTARIX: ${doc.verificationId}`, {
          x: width - 300,
          y: height - 30,
          size: 14,
          color: rgb(0, 0.53, 0.22),
        });

        const pdfBytes = await pdfDoc.save();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="VERIFIED_${doc.studentName || 'Document'}.pdf"`);
        return res.send(Buffer.from(pdfBytes));
      } catch (pdfErr) {
        console.error("PDF Watermark Error: ", pdfErr);
      }
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${doc.studentName || 'Document'}.pdf"`);
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: "Download failed" });
  }
});

router.get("/my-documents", auth, async (req, res) => {
  const docs = await StudentDoc.findAll({ where: { student: req.user.id }, order: [['createdAt', 'DESC']] });
  res.json(docs);
});

router.delete("/delete/:id", auth, async (req, res) => {
  try {
    const doc = await StudentDoc.findOne({ where: { id: req.params.id, student: req.user.id } });
    if (!doc) return res.status(404).json({ error: "Document not found" });

    await doc.destroy();
    res.json({ message: "Document deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete" });
  }
});

const Notification = require("../models/Notification");

router.get("/notifications", auth, async (req, res) => {
  try {
    // Bring all notifications for students
    const notes = await Notification.findAll({ order: [['createdAt', 'DESC']] });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// @route GET /api/student/invites
router.get("/invites", auth, async (req, res) => {
  try {
    if (req.user.role !== "student") return res.status(403).json({ error: "Only students allowed" });

    const User = require("../models/User");
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const StudentInvite = require("../models/StudentInvite");
    const invites = await StudentInvite.findAll({
      where: { studentEmail: user.email.toLowerCase() },
      order: [['createdAt', 'DESC']]
    });

    const StudentDoc = require("../models/StudentDoc");
    const decorated = [];
    for (const invite of invites) {
      const doc = await StudentDoc.findOne({
        where: { student: user.id, docType: invite.docType }
      });

      const companyUser = await User.findByPk(invite.companyId);
      const companyName = companyUser ? companyUser.name : "Corporate Authority";

      decorated.push({
        id: invite.id,
        companyName,
        docType: invite.docType,
        department: invite.department,
        status: doc ? doc.status : "Pending Upload",
        createdAt: invite.createdAt
      });
    }

    res.json(decorated);
  } catch (err) {
    console.error("STUDENT INVITES GET ERROR:", err);
    res.status(500).json({ error: "Failed to fetch requests" });
  }
});

module.exports = router;
