
const express = require("express");
const cors = require("cors");
const multer = require("multer");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Image upload configuration
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
  },
});

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "TruthGuard backend is running!",
  });
});

// TEXT ANALYSIS API (Existing route - preserved)
app.post("/api/analyze", async (req, res) => {
  const { newsText } = req.body || {};

  if (typeof newsText !== "string" || !newsText.trim()) {
    return res.status(400).json({
      success: false,
      message: "News text is required.",
    });
  }

  try {
    const mlResponse = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ newsText }),
    });

    const result = await mlResponse.json();

    return res.status(mlResponse.status).json(result);
  } catch (error) {
    console.error("Text ML service connection error:", error.message);

    return res.status(503).json({
      success: false,
      message: "Could not connect to the Python text ML service.",
    });
  }
});

// IMAGE ANALYSIS API (New route)
app.post("/api/analyze-image", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload an image.",
    });
  }

  try {
    const formData = new FormData();

    const imageBlob = new Blob([req.file.buffer], {
      type: req.file.mimetype,
    });

    formData.append("image", imageBlob, req.file.originalname);

    const mlResponse = await fetch(
      "http://127.0.0.1:8001/analyze-image",
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await mlResponse.json();

    return res.status(mlResponse.status).json(result);

  } catch (error) {
    console.error("Image ML service connection error:", error.message);

    return res.status(503).json({
      success: false,
      message: "Could not connect to the Python image analysis service.",
    });
  }
});

// Upload error handling
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        success: false,
        message: "Image must be smaller than 10 MB.",
      });
    }
  }

  if (error.message === "Only JPG, PNG and WEBP images are allowed.") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  console.error("Backend error:", error.message);

  return res.status(500).json({
    success: false,
    message: "Something went wrong on the server.",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`TruthGuard backend running at http://localhost:${PORT}`);
});
