const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ================= REGISTER =================
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, institution, studentIdStr, enrollment } = req.body;
    console.log("Register Attempt:", { name, email, role });

    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(400).json({ error: "User already exists" });



    // Hash password (8 rounds for better speed)
    const hashed = await bcrypt.hash(password, 8);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashed,
      role, // admin | student | company
      institution,
      studentIdStr,
      enrollment
    });

    res.json({
      message: "User registered successfully",
      user: {
        id: user.id,
        name: user.name,
        role: user.role
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Register failed" });
  }
});

// ================= LOGIN =================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("Login Attempt:", email);

    const user = await User.findOne({ where: { email: email.trim() } });
    if (!user) {
      console.log("❌ Login Failed: User not found ->", email);
      return res.status(400).json({ error: "User not found" });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      console.log("❌ Login Failed: Wrong password for ->", email);
      return res.status(400).json({ error: "Wrong password" });
    }


    // 🔐 CREATE TOKEN
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token: token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        institution: user.institution,
        studentIdStr: user.studentIdStr,
        enrollment: user.enrollment
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

module.exports = router;
