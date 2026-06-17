const router = require("express").Router();
const { Op } = require("sequelize");
const path = require("path");
const fs = require("fs");

const auth = require("./authMiddleware");
const StudentDoc = require("../models/StudentDoc");
const OriginalDoc = require("../models/OriginalDoc");
const comparePDF = require("../utils/comparePdf");
const { SIMILARITY_THRESHOLD } = require("../config/constants");
const { getAIRejectionReason, getAIDocInsights } = require("../utils/aiReason");
const { getFileBuffer } = require("../utils/cloud");
const { nanoid } = require("nanoid");

// @route GET /api/company/stats
router.get("/stats", auth, async (req, res) => {
  try {
    if (req.user.role !== "company") return res.status(403).json({ error: "Only company allowed" });

    const [approved, rejected, pending, docs] = await Promise.all([
      StudentDoc.count({ where: { status: "approved" } }),
      StudentDoc.count({ where: { status: "rejected" } }),
      StudentDoc.count({ where: { status: "pending" } }),
      StudentDoc.findAll({ attributes: ['similarity', 'status'] })
    ]);

    let totalRisk = 0;
    let riskCount = 0;

    docs.filter(d => d.status === "rejected").forEach(d => {
      totalRisk += (100 - (d.similarity || 0));
      riskCount++;
    });

    const avgRisk = riskCount > 0 ? Math.round(totalRisk / riskCount) : 0;

    const totalProcessed = approved + rejected;
    const fraudRate = totalProcessed > 0 ? Math.round((rejected / totalProcessed) * 100) : 0;

    res.json({
      totalSecured: approved,
      fraudRate: fraudRate,
      avgRiskScore: avgRisk,
      pendingQueue: pending
    });

  } catch (err) {
    res.status(500).json({ error: "Stats failed" });
  }
});

// ================= ROLE CHECK =================
function ensureCompany(req, res) {
  if (!req.user || req.user.role !== "company") {
    res.status(403).json({ error: "Only company allowed" });
    return false;
  }
  return true;
}

/* =====================================================
   ================= GET COMPANY DOCUMENTS ===============
   ===================================================== */

router.get("/documents", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;

    const filter = { ...req.query };

    // Remove empty filters
    Object.keys(filter).forEach(key => {
      if (!filter[key]) delete filter[key];
    });

    const docs = await StudentDoc.findAll({ where: filter, order: [['createdAt', 'DESC']] });

    res.json(docs);

  } catch (err) {
    console.error("COMPANY DOCUMENT FETCH ERROR:", err);
    res.status(500).json({ error: "Failed to fetch documents" });
  }
});

/* =====================================================
   ================= VERIFY DOCUMENT ====================
   ===================================================== */

router.post("/verify/:id", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;

    const s = await StudentDoc.findByPk(req.params.id);
    if (!s) return res.status(404).json({ error: "Student doc not found" });

    // ===== HASH FAST VERIFY =====
    const hashMatch = await OriginalDoc.findOne({ where: { hash: s.fileHash } });

    if (hashMatch) {
      s.status = "approved";
      s.similarity = 100;
      if (!s.verificationId) {
        s.verificationId = "VR" + nanoid(10).toUpperCase();
      }
      await s.save();

      return res.json({
        message: "Verified via HASH",
        status: "approved",
        similarity: 100,
        vid: s.verificationId
      });
    }


    // ===== METADATA MATCH =====
    const originals = await OriginalDoc.findAll({
      where: {
        department: { [Op.iRegexp]: "^" + (s.department || "").trim() + "$" },
        year: { [Op.iRegexp]: "^" + (s.year || "").trim() + "$" },
        docType: { [Op.iRegexp]: "^" + (s.docType || "").trim() + "$" }
      }
    });

    if (!originals.length) {
      s.status = "rejected";
      s.similarity = 0;
      s.rejectionReason = "Your uploaded document is not original because the original master document is not present in the system. Please contact the administrator.";
      await s.save();

      return res.json({
        message: "No matching original",
        status: "rejected",
        similarity: 0
      });
    }

    // ===== PDF SIMILARITY CHECK =====
    let best = 0;
    let closestOriginal = null;

    for (const o of originals) {
      try {
        const sim = await comparePDF(s.filename, o.filename);
        if (sim >= best) {
          best = sim;
          closestOriginal = o;
        }
      } catch (err) {
        console.error("Similarity matching error:", err);
      }
    }


    const finalSim = Math.round(best);

    s.similarity = finalSim;
    if (finalSim === 100) {
      s.status = "approved";
      if (!s.verificationId) {
        s.verificationId = "VR" + nanoid(10).toUpperCase();
      }
      s.rejectionReason = null; // Clear if previously rejected
    } else {
      s.status = "rejected";
      if (closestOriginal) {
        try {
          s.rejectionReason = await getAIRejectionReason(s.filename, closestOriginal.filename);
        } catch (e) {
          console.error("Failed to generate AI Rejection Reason", e);
          s.rejectionReason = "AI Analysis failed to generate a detailed reason.";
        }
      } else {
        s.rejectionReason = "No detailed reason was provided for this rejection. Please contact the administrator for manual review.";
      }
    }

    await s.save();

    res.json({
      message: "Verification completed",
      status: s.status,
      similarity: finalSim,
      vid: s.verificationId
    });


  } catch (err) {
    console.error("VERIFY ERROR:", err);
    res.status(500).json({ error: "Verification failed" });
  }
});

/* =====================================================
   ================= HR MANUAL OVERRIDE =================
   ===================================================== */
router.post("/manual-verify/:id", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;
    const s = await StudentDoc.findByPk(req.params.id);
    if (!s) return res.status(404).json({ error: "Student doc not found" });

    s.status = "approved";
    if (!s.verificationId) {
      s.verificationId = "VR" + nanoid(10).toUpperCase();
    }
    s.rejectionReason = null;
    await s.save();

    res.json({
      message: "Manually verified by HR override",
      status: "approved",
      similarity: s.similarity,
      vid: s.verificationId
    });
  } catch (err) {
    console.error("MANUAL VERIFY ERROR:", err);
    res.status(500).json({ error: "Manual override failed" });
  }
});

/* =====================================================
   ================= REJECT DOCUMENT ====================
   ===================================================== */

router.post("/reject/:id", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;

    const doc = await StudentDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "Document not found" });

    doc.status = "rejected";
    doc.similarity = 0;

    // ✅ AI REJECTION REASON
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
      doc.similarity = 0; // Manually rejected -> sync similarity down
    } else {
      doc.rejectionReason = "Your uploaded document is not original because the original master document is not present in the system. Please contact the administrator.";
    }

    await doc.save();
    res.json({ message: "Rejected successfully with AI analysis", document: doc });

  } catch (err) {
    console.error("REJECT ERROR:", err);
    res.status(500).json({ error: "Reject failed" });
  }
});


/* =====================================================
   ================= DOWNLOAD DOCUMENT ==================
   ===================================================== */

const { PDFDocument, rgb } = require('pdf-lib');

router.get("/download/:id", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;

    const doc = await StudentDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "File not found" });

    // Download from Cloudinary or local file
    let existingPdfBytes;
    if (doc.filename.startsWith("http")) {
      existingPdfBytes = await getFileBuffer(doc.filename);
    } else {
      const filePath = path.join(__dirname, "..", "uploads", "student", doc.filename);
      if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File not found" });
      existingPdfBytes = fs.readFileSync(filePath);
    }

    // If we want to add a watermark
    if (doc && doc.status === "approved" && doc.verificationId) {
      try {
        const pdfDoc = await PDFDocument.load(existingPdfBytes);
        const pages = pdfDoc.getPages();
        const firstPage = pages[0];

        // Ensure we capture the page dimensions
        const { width, height } = firstPage.getSize();

        firstPage.drawText(`VERIFIED BY NOTARIX: ${doc.verificationId}`, {
          x: width - 300,
          y: height - 30, // Top right corner
          size: 14,
          color: rgb(0, 0.53, 0.22), // Dark Green
        });

        const pdfBytes = await pdfDoc.save();

        // Return dynamic buffer instead of downloading raw file stream
        res.setHeader('Content-Disposition', `attachment; filename="VERIFIED_${doc.studentName || 'Document'}.pdf"`);
        res.setHeader('Content-Type', 'application/pdf');
        return res.send(Buffer.from(pdfBytes));

      } catch (pdfErr) {
        console.error("PDF Watermark Error: ", pdfErr);
        // Fallback to regular download if watermarking fails
        res.setHeader('Content-Disposition', `attachment; filename="${doc.studentName || 'Document'}.pdf"`);
        res.setHeader('Content-Type', 'application/pdf');
        return res.send(existingPdfBytes);
      }
    }

    // Regular fallback
    res.setHeader('Content-Disposition', `attachment; filename="${doc.studentName || 'Document'}.pdf"`);
    res.setHeader('Content-Type', 'application/pdf');
    res.send(existingPdfBytes);

  } catch (err) {
    console.error("DOWNLOAD ERROR:", err);
    res.status(500).json({ error: "Download failed" });
  }
});

/* =====================================================
   ================= PREVIEW DOCUMENT ===================
   ===================================================== */

router.get("/preview/:id", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;

    const doc = await StudentDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "File not found" });

    let existingPdfBytes;
    if (doc.filename.startsWith("http")) {
      existingPdfBytes = await getFileBuffer(doc.filename);
    } else {
      const filePath = path.join(__dirname, "..", "uploads", "student", doc.filename);
      if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File not found" });
      existingPdfBytes = fs.readFileSync(filePath);
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="preview.pdf"');
    res.send(existingPdfBytes);

  } catch (err) {
    console.error("PREVIEW ERROR:", err);
    res.status(500).json({ error: "Preview failed" });
  }
});

router.delete("/delete/:id", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;

    const doc = await StudentDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "Document not found" });

    await doc.destroy();
    res.json({ message: "Document deleted successfully" });

  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).json({ error: "Delete failed" });
  }
});

// @route GET /api/company/insights/:id
// @desc Get AI-powered fraud & document insights for company
router.get("/insights/:id", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;

    const doc = await StudentDoc.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ error: "Doc not found" });

    // Return cached insights ONLY if they don't look like an error message or "empty text" fallback
    const isError = doc.aiInsights && (
      doc.aiInsights.includes("AI analysis failed") ||
      doc.aiInsights.includes("API Key is missing") ||
      doc.aiInsights.includes("no document text") ||
      doc.aiInsights.includes("text is empty")
    );

    if (doc.aiInsights && !isError) {
      return res.json({ insights: doc.aiInsights });
    }


    const insights = await getAIDocInsights(doc.filename);

    doc.aiInsights = insights;
    await doc.save();

    res.json({ insights });
  } catch (err) {
    res.status(500).json({ error: "AI Insight failed" });
  }
});

// ================= NOTIFICATIONS =================
const Notification = require("../models/Notification");

// @route POST /api/company/notification
router.post("/notification", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;
    const { title, message, companyName: bodyCompanyName } = req.body;

    const companyName = bodyCompanyName || req.user.name || "Corporate Authority";

    const newNotif = await Notification.create({
      title,
      message,
      companyId: req.user.id,
      companyName
    });

    res.json(newNotif);
  } catch (err) {
    console.error("NOTIFICATION POST ERROR:", err);
    res.status(500).json({ error: "Failed to post notification" });
  }
});

// @route GET /api/company/notifications
router.get("/notifications", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;
    const notes = await Notification.findAll({ where: { companyId: req.user.id }, order: [['createdAt', 'DESC']] });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// @route DELETE /api/company/notification/:id
router.delete("/notification/:id", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;
    await Notification.destroy({ where: { id: req.params.id, companyId: req.user.id } });
    res.json({ message: "Notification deleted" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
});

// ================= STUDENT INVITES / UPLOAD REQUESTS =================
const StudentInvite = require("../models/StudentInvite");
const User = require("../models/User");

// @route POST /api/company/invites
router.post("/invites", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;
    const { studentName, studentEmail, department, docType } = req.body;

    if (!studentName || !studentEmail || !department || !docType) {
      return res.status(400).json({ error: "Please provide all required fields" });
    }

    const invite = await StudentInvite.create({
      studentName: studentName.trim(),
      studentEmail: studentEmail.trim().toLowerCase(),
      department: department.trim(),
      docType: docType.trim(),
      companyId: req.user.id
    });

    res.json(invite);
  } catch (err) {
    console.error("INVITE POST ERROR:", err);
    res.status(500).json({ error: "Failed to create request" });
  }
});

// @route GET /api/company/invites
router.get("/invites", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;

    const invites = await StudentInvite.findAll({
      where: { companyId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    const decoratedInvites = [];

    for (const invite of invites) {
      const user = await User.findOne({ where: { email: invite.studentEmail } });

      let registrationStatus = "Not Registered";
      let uploadStatus = "Pending Upload";
      let documentId = null;
      let similarity = 0;

      if (user) {
        registrationStatus = "Registered";
        const doc = await StudentDoc.findOne({
          where: {
            student: user.id,
            docType: invite.docType
          }
        });

        if (doc) {
          uploadStatus = doc.status;
          documentId = doc.id;
          similarity = doc.similarity;
        }
      }

      decoratedInvites.push({
        id: invite.id,
        studentName: invite.studentName,
        studentEmail: invite.studentEmail,
        department: invite.department,
        docType: invite.docType,
        createdAt: invite.createdAt,
        registrationStatus,
        uploadStatus,
        documentId,
        similarity
      });
    }

    res.json(decoratedInvites);
  } catch (err) {
    console.error("INVITES GET ERROR:", err);
    res.status(500).json({ error: "Failed to fetch requests" });
  }
});

// @route DELETE /api/company/invites/:id
router.delete("/invites/:id", auth, async (req, res) => {
  try {
    if (!ensureCompany(req, res)) return;
    await StudentInvite.destroy({ where: { id: req.params.id, companyId: req.user.id } });
    res.json({ message: "Request deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Delete request failed" });
  }
});

module.exports = router;
