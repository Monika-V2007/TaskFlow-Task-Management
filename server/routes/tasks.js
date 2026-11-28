const express = require("express");
const db = require("../db");
const auth = require("../middleware/auth");
const router = express.Router();
router.use(auth);

const fields = ["title", "description", "status", "priority", "due_date"];
const validStatus = ["todo", "inprogress", "done"];
const validPriority = ["low", "medium", "high"];

router.get("/", (req, res) => {
  const tasks = db.prepare("SELECT id,title,description,status,priority,due_date,created_at,updated_at FROM tasks WHERE user_id = ? ORDER BY CASE status WHEN 'inprogress' THEN 1 WHEN 'todo' THEN 2 ELSE 3 END, created_at DESC").all(req.user.id);
  res.json(tasks);
});
router.post("/", (req, res) => {
  const { title, description = "", status = "todo", priority = "medium", due_date = null } = req.body || {};
  if (!title?.trim()) return res.status(400).json({ message: "Task title is required." });
  if (!validStatus.includes(status) || !validPriority.includes(priority)) return res.status(400).json({ message: "Invalid task status or priority." });
  const result = db.prepare("INSERT INTO tasks (user_id,title,description,status,priority,due_date) VALUES (?,?,?,?,?,?)")
    .run(req.user.id, title.trim(), description, status, priority, due_date || null);
  res.status(201).json(db.prepare("SELECT id,title,description,status,priority,due_date,created_at,updated_at FROM tasks WHERE id=? AND user_id=?").get(result.lastInsertRowid, req.user.id));
});
router.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare("SELECT * FROM tasks WHERE id=? AND user_id=?").get(id, req.user.id);
  if (!existing) return res.status(404).json({ message: "Task not found." });
  const data = { ...existing };
  for (const field of fields) if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) data[field] = req.body[field];
  if (!data.title?.trim()) return res.status(400).json({ message: "Task title is required." });
  if (!validStatus.includes(data.status) || !validPriority.includes(data.priority)) return res.status(400).json({ message: "Invalid task status or priority." });
  db.prepare("UPDATE tasks SET title=?,description=?,status=?,priority=?,due_date=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?")
    .run(data.title.trim(), data.description || "", data.status, data.priority, data.due_date || null, id, req.user.id);
  res.json(db.prepare("SELECT id,title,description,status,priority,due_date,created_at,updated_at FROM tasks WHERE id=? AND user_id=?").get(id, req.user.id));
});
router.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM tasks WHERE id=? AND user_id=?").run(Number(req.params.id), req.user.id);
  if (!result.changes) return res.status(404).json({ message: "Task not found." });
  res.json({ message: "Task deleted successfully." });
});
module.exports = router;