const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const app = express();
const frontendDir = path.join(__dirname, "../vendor-app-frontend");
const sourceUploadDir = path.join(__dirname, "uploads");
const uploadDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : sourceUploadDir;

fs.mkdirSync(uploadDir, { recursive: true });
if (path.resolve(uploadDir) !== path.resolve(sourceUploadDir) && fs.existsSync(sourceUploadDir)) {
  for (const entry of fs.readdirSync(sourceUploadDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const sourcePath = path.join(sourceUploadDir, entry.name);
    const destinationPath = path.join(uploadDir, entry.name);
    if (!fs.existsSync(destinationPath)) {
      fs.copyFileSync(sourcePath, destinationPath);
    }
  }
}

// Middleware
app.use(cors());
app.use(express.json());

// Serve static uploads folder for images
app.use("/uploads", express.static(uploadDir));

// Routes
app.use("/api", require("./routes/auth"));
app.get("/api/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable"
  });
});
app.use(express.static(frontendDir));

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB Connected");

  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`🚀 Server running on port ${port}`));
}

startServer().catch(error => {
  console.error("❌ Server startup failed:", error);
  process.exit(1);
});
