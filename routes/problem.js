const express = require("express");
const db = require("../config/db");

const router = express.Router();

/* Add Problem */
router.post("/add", (req, res) => {
  const { title, topic, difficulty, link } = req.body;

  if (!title || !topic || !difficulty) {
    return res.status(400).json({ error: "All fields required" });
  }

  const sql = "INSERT INTO problems (title, topic, difficulty, link) VALUES (?, ?, ?, ?)";
  db.query(sql, [title, topic, difficulty, link], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json({ message: "Problem added successfully ✅" });
  });
});

/* Get All Problems */
router.get("/all", (req, res) => {
  db.query("SELECT * FROM problems", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json(results);
  });
});
/* Mark Problem as Solved */
router.post("/solve", (req, res) => {
  const { user_id, problem_id } = req.body;

  if (!user_id || !problem_id) {
    return res.status(400).json({ error: "Missing data" });
  }

  const sql = "INSERT INTO user_progress (user_id, problem_id, status) VALUES (?, ?, ?)";

  db.query(sql, [user_id, problem_id, "Solved"], (err, result) => {
    if (err) {
      // Prevent duplicate solve
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ error: "Already marked as solved" });
      }
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: "Marked as solved ✅" });
  });
});
/* Get Solved Problems for User */
router.get("/solved/:userId", (req, res) => {
  const userId = req.params.userId;

  const sql = "SELECT problem_id FROM user_progress WHERE user_id = ?";

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json(results);
  });
});

module.exports = router;