const router = require("express").Router();
const StudentDoc = require("../models/StudentDoc");
const OriginalDoc = require("../models/OriginalDoc");

// @route GET /api/verify/status/:vid
// @desc Public route to verify a document by its Verification ID
router.get("/status/:vid", async (req, res) => {
    try {
        const doc = await StudentDoc.findOne({ where: { verificationId: req.params.vid }, include: [{ association: "studentDetails", attributes: ["name", "email"] }] });

        if (!doc) {
            return res.status(404).json({ error: "Invalid Verification ID" });
        }

        // Find the blockchain record from the original doc it matched
        const original = await OriginalDoc.findOne({
            where: {
                department: doc.department,
                year: doc.year,
                docType: doc.docType
            }
        });

        res.json({
            status: doc.status,
            student: doc.studentDetails?.name || doc.studentName,
            department: doc.department,
            year: doc.year,
            docType: doc.docType,
            similarity: doc.similarity,
            verifiedDate: doc.updatedAt,
            blockchainTx: original ? original.blockchainTx : "On-chain record not found",
            isAuthentic: doc.status === "approved" && doc.similarity === 100
        });

    } catch (err) {
        res.status(500).json({ error: "Verification system error" });
    }
});

module.exports = router;
