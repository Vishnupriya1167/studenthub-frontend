const http = require("http");
const mysql = require("mysql2");
require("dotenv").config();
const fs = require("fs");

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),

  ssl: {
    ca: fs.readFileSync(__dirname + "/isrgrootx1.pem"),
  },

  waitForConnections: true,
  connectionLimit: 5,
  maxIdle: 2,
  idleTimeout: 60000,
  queueLimit: 0,
});
db.on("connection", (connection) => {
  connection.on("error", (err) => {
    console.error("Database connection error:", err.code);
  });
});

db.getConnection((err, connection) => {
  if (err) {
    console.log("Database connection failed:", err);
    return;
  }

  console.log("MySQL Connected Successfully!");
  connection.release();
});

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  const allowedOrigins = [
    "http://localhost:5173",
    "https://studenthub-frontend.vercel.app",
  ];

  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS",
  );

  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  if (req.method === "GET" && pathname === "/students") {
    db.query("SELECT * FROM students", (err, results) => {
      if (err) {
        res.writeHead(500);
        return res.end("Database error");
      }

      res.writeHead(200, {
        "Content-Type": "application/json",
      });

      res.end(JSON.stringify(results));
    });
  } else if (req.method === "POST" && pathname === "/students") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      const newStudent = JSON.parse(body);

      const { name, email, course } = newStudent;

      db.query(
        "INSERT INTO students (name, email, course) VALUES (?, ?, ?)",
        [name, email, course],
        (err, result) => {
          if (err) {
            res.writeHead(500, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ error: "Failed to add student" }));
          }

          res.writeHead(201, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              message: "Student added successfully!",
              id: result.insertId,
            }),
          );
        },
      );
    });
  } else if (req.method === "PUT" && pathname.startsWith("/students/")) {
    const id = pathname.split("/")[2];
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      const { name, email, course } = JSON.parse(body);

      db.query(
        "UPDATE students SET name = ?, email = ?, course = ? WHERE id = ?",
        [name, email, course, id],
        (err, result) => {
          if (err) {
            res.writeHead(500, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ error: "Update failed" }));
          }

          if (result.affectedRows === 0) {
            res.writeHead(404, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ error: "Student not found" }));
          }

          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "Student updated successfully!" }));
        },
      );
    });
  } else if (req.method === "DELETE" && pathname.startsWith("/students/")) {
    const id = pathname.split("/")[2];

    db.query("DELETE FROM students WHERE id = ?", [id], (err, result) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Delete failed" }));
      }

      if (result.affectedRows === 0) {
        res.writeHead(404, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "Student not found" }));
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Student deleted successfully!" }));
    });
  } else {
    res.writeHead(404);
    res.end("Route not found");
  }
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
