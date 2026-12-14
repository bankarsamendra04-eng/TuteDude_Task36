const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const requireAuth = require("./middleware/requireAuth");
const User = require("./models/User");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Server is running" });
});

app.use("/api/auth", authRoutes);

app.get("/api/protected", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("username");
    if (!user) {
      return res.status(401).json({ message: "User no longer exists." });
    }

    return res.status(200).json({
      message: "Access granted to protected route",
      userId: req.userId,
      username: user.username,
      expiresAt: req.tokenExp ? new Date(req.tokenExp * 1000).toISOString() : null,
    });
  } catch (error) {
    console.error("Error in protected route:", error.message);
    return res.status(500).json({ message: "Internal server error." });
  }
});

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
