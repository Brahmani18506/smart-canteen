const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Please log in first." });
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Your session has expired. Please log in again.",
    });
  }
}

function managerOnly(req, res, next) {
  if (req.user?.role !== "manager") {
    return res.status(403).json({
      message: "Manager access required.",
    });
  }

  next();
}

module.exports = { auth, managerOnly };