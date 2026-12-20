

const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.static(__dirname));

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    studio: "MG AI STUDIO",
    status: "online"
  });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("Video files only"));
    }
  }
});

app.post("/api/upload", upload.single("video"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: "No video selected"
    });
  }

  res.json({
    success: true,
    filename: req.file.filename,
    url: "/uploads/" + req.file.filename
  });
});

app.post("/api/import-link", (req, res) => {
  try {
    const url = new URL(req.body.url);

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Invalid URL");
    }

    res.json({
      success: true,
      message: "Link received. Video download integration is pending."
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: "Invalid video URL"
    });
  }
});

app.use((err, req, res, next) => {
  res.status(400).json({
    success: false,
    error: err.message
  });
});

app.listen(PORT, () => {
  console.log("MG AI STUDIO running on port " + PORT);
});
