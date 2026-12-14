const jwt = require("jsonwebtoken");

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || typeof authHeader !== "string") {
    return res.status(401).json({ message: "Authorization header is missing." });
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1].trim()) {
    return res.status(401).json({ message: "Invalid authorization format. Expected: Bearer <token>." });
  }

  const token = parts[1].trim();
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    console.error("JWT_SECRET is not defined in environment variables.");
    return res.status(500).json({ message: "Server configuration error." });
  }

  try {
    const decodedToken = jwt.verify(token, jwtSecret);

    if (!decodedToken || !decodedToken.userId) {
      return res.status(401).json({ message: "Invalid token payload." });
    }

    req.userId = decodedToken.userId;
    req.tokenExp = decodedToken.exp;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token has expired." });
    }
    return res.status(401).json({ message: "Invalid token." });
  }
};

module.exports = requireAuth;
