const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const authRoutes = require("./routes/auth");
const problemRoutes = require("./routes/problem");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/problems", problemRoutes);

app.get("/", (req, res) => {
  res.send("EduGenie Backend Running 🚀");
});

app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});