const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const router = express.Router();

function makeToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
}
router.post("/register", (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: "Name, email and password are required." });
  if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters." });
  const normalizedEmail = email.trim().toLowerCase();
  try {
    const info = db.prepare("INSERT INTO users (name,email,password_hash) VALUES (?,?,?)")
      .run(name.trim(), normalizedEmail, bcrypt.hashSync(password, 12));
    const user = { id: info.lastInsertRowid, name: name.trim(), email: normalizedEmail };
    res.status(201).json({ token: makeToken(user), user });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") return res.status(409).json({ message: "An account with this email already exists." });
    res.status(500).json({ message: "Could not create account." });
  }
});
router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: "Email and password are required." });
  const user = db.prepare("SELECT id,name,email,password_hash FROM users WHERE email = ?").get(email.trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) return res.status(401).json({ message: "Incorrect email or password." });
  res.json({ token: makeToken(user), user: { id: user.id, name: user.name, email: user.email } });
});
module.exports = router;