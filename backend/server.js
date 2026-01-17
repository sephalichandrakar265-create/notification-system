const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = new sqlite3.Database("./db.sqlite");

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS Notifications(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    type TEXT,
    title TEXT,
    message TEXT,
    data TEXT,
    priority TEXT,
    read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS NotificationPreferences(
    user_id TEXT PRIMARY KEY,
    email_enabled INTEGER,
    push_enabled INTEGER,
    inapp_enabled INTEGER,
    frequency TEXT
  )`);
});

app.post("/notifications/send", (req, res) => {
  const { user_id, type, priority, data } = req.body;
  const title = type.replace("_", " ");
  const message = `New ${type} received`;

  db.run(
    `INSERT INTO Notifications(user_id,type,title,message,data,priority)
     VALUES(?,?,?,?,?,?)`,
    [user_id, type, title, message, JSON.stringify(data), priority],
    function () {
      res.json({ success: true, id: this.lastID });
    }
  );
});

app.get("/notifications/user/:id", (req, res) => {
  db.all(
    `SELECT * FROM Notifications WHERE user_id=? ORDER BY created_at DESC`,
    [req.params.id],
    (err, rows) => res.json(rows)
  );
});

app.patch("/notifications/:id/read", (req, res) => {
  db.run(`UPDATE Notifications SET read=1 WHERE id=?`, [req.params.id]);
  res.json({ success: true });
});

app.get("/notifications/user/:id/preferences", (req, res) => {
  db.get(
    `SELECT * FROM NotificationPreferences WHERE user_id=?`,
    [req.params.id],
    (err, row) => res.json(row || {})
  );
});

app.put("/notifications/user/:id/preferences", (req, res) => {
  const { email_enabled, push_enabled, inapp_enabled, frequency } = req.body;
  db.run(
    `INSERT OR REPLACE INTO NotificationPreferences VALUES(?,?,?,?,?)`,
    [req.params.id, email_enabled, push_enabled, inapp_enabled, frequency]
  );
  res.json({ success: true });
});

app.listen(3000, () => console.log("Backend running on port 3000"));
