// Load required modules
const express = require("express");       // Backend framework
const cors = require("cors");             // Allow frontend-backend communication
const mysql = require("mysql2");

// Create a connection pool
const db = mysql.createPool({
  host: "localhost",      // your MySQL server
  user: "root",           // your MySQL username
  password: "beinpresent@21", // replace with your MySQL password
  database: "bvpcoe_pyq"     // the database we created
});

// Test connection
db.getConnection((err, connection) => {
  if (err) {
    console.error("Database connection failed:", err);
  } else {
    console.log("Database connected successfully ✅");
    connection.release(); // release connection back to pool
  }
});

// Create app
const app = express();
const PORT = 5000; // Port your server will run on

// Middleware
app.use(cors());          // Enable CORS
app.use(express.json());  // Parse JSON data in requests
const fileUpload = require("express-fileupload");
app.use('/uploads', express.static(__dirname + '/uploads'));

// Middleware to handle file uploads
app.use(fileUpload());
app.use('/uploads', express.static(__dirname + '/uploads'));

// Test route
app.get("/", (req, res) => {
  res.send("Backend server is running 🚀");
});
app.post("/upload", (req, res) => {
  if (!req.files || !req.files.paper) {
    return res.status(400).send("No file uploaded.");
  }

  const paper = req.files.paper;       // Uploaded file
  const name = req.body.name;           // Paper name
  const branch = req.body.branch;       // Branch
  const year = req.body.year;           // Year
  const uploadPath = __dirname + "/uploads/" + paper.name;

  // Move file to uploads folder
  paper.mv(uploadPath, (err) => {
    if (err) return res.status(500).send(err);

    // Save record to database
    const sql = "INSERT INTO pyqs (file_name, name, branch, year) VALUES (?, ?, ?, ?)";
    db.query(sql, [paper.name, name, branch, year], (err, result) => {
      if (err) return res.status(500).send(err);
      res.send("File uploaded and saved to database successfully ✅");
    });
  });
});
// ---------------------
// View all uploaded papers
// ---------------------
app.get("/papers", (req, res) => {
  const sql = "SELECT id, file_name, name, branch, year, uploaded_at FROM pyqs ORDER BY uploaded_at DESC";
  
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).send(err);
    }
    res.json(results); // send all records as JSON
  });
});
// Force download route
app.get("/download/:filename", (req, res) => {
  const file = path.join(__dirname, "uploads", req.params.filename);
  res.download(file); // This forces download instead of opening
});

// Serve the uploads folder
app.use('/uploads', express.static(__dirname + '/uploads'));

// Serve frontend files from the main project folder
const path = require('path');
app.use(express.static(path.join(__dirname, '..'))); // '..' goes one folder up to BVPCOE PYQ

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
