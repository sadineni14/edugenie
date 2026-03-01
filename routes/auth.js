const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

/* ===========================
   REGISTER ROUTE
=========================== */
router.post("/register", async (req, res) => {
  console.log("Register route hit");

  const { name, email, password } = req.body;

  // Validation
  if (!name || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

    db.query(sql, [name, email, hashedPassword], (err, result) => {
      if (err) {
        console.log("Database Error:", err);

        // If duplicate email
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({ error: "Email already registered" });
        }

        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({
        message: "User registered successfully ✅",
        userId: result.insertId,
      });
    });

  } catch (error) {
    console.log("Server Error:", error);
    res.status(500).json({ error: "Server error" });
  }
});


/* ===========================
   LOGIN ROUTE
=========================== */
router.post("/login", (req, res) => {
  console.log("Login route hit");

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.log("Database Error:", err);
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(400).json({ error: "User not found" });
    }

    const user = results[0];

    try {
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(400).json({ error: "Invalid password" });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email },
        "edugenie_secret_key",   // Later we move this to .env
        { expiresIn: "1h" }
      );

      res.json({
        message: "Login successful ✅",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        }
      });

    } catch (error) {
      console.log("Compare Error:", error);
      res.status(500).json({ error: "Server error" });
    }
  });
});

module.exports = router;