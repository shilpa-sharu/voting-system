const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcryptjs");
const session = require("express-session");

const app = express();
const db = new sqlite3.Database("./database.db");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(
  session({
    secret: "voting_secret",
    resave: false,
    saveUninitialized: true,
  })
);

/* DATABASE */
db.run(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,
  password TEXT
)`);

db.run(`
CREATE TABLE IF NOT EXISTS votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  candidate TEXT
)`);

/* REGISTER */
app.post("/register", (req, res) => {
  const { username, password } = req.body;
  const hash = bcrypt.hashSync(password, 8);

  db.run(
    "INSERT INTO users (username, password) VALUES (?,?)",
    [username, hash],
    err => {
      if (err) return res.send("User already exists");
      res.send("Registered successfully");
    }
  );
});

/* LOGIN */
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE username = ?",
    [username],
    (err, user) => {
      if (!user || !bcrypt.compareSync(password, user.password))
        return res.send("Invalid login");

      req.session.user = username;
      res.send("Login successful");
    }
  );
});

/* VOTE */
app.post("/vote", (req, res) => {
  if (!req.session.user) return res.send("Login required");

  const { candidate } = req.body;
  db.run("INSERT INTO votes (candidate) VALUES (?)", [candidate]);
  res.send("Vote recorded successfully");
});

/* RESULTS */
app.get("/results", (req, res) => {
  db.all(
    "SELECT candidate, COUNT(*) AS total FROM votes GROUP BY candidate",
    [],
    (err, rows) => res.json(rows)
  );
});

app.listen(3000, () =>
  console.log("Server running at http://localhost:3000/login.html")
);
