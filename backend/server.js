const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "TruthGuard backend is running!",
  });
});

// News analysis API

app.post("/api/analyze", async (req, res) => {
  const { newsText } = req.body || {};

  if (typeof newsText !== "string" || !newsText.trim()) {
    return res.status(400).json({
      success: false,
      message: "News text is required.",
    });
  }

  try {
    // Forward the article to the Python ML service
    const mlResponse = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ newsText }),
    });

    const result = await mlResponse.json();

    // Forward the ML service response to the frontend
    return res.status(mlResponse.status).json(result);
  } catch (error) {
    console.error("ML service connection error:", error.message);

    return res.status(503).json({
      success: false,
      message: "Could not connect to the Python ML service. Make sure Flask is running.",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`TruthGuard server running at http://localhost:${PORT}`);
});