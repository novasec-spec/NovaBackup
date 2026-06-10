const jwt = require("jsonwebtoken");
const { getDB } = require("../database/db");

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "No token provided"
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const db = getDB();
    const sessionQuery = db.exec(`
      SELECT * FROM sessions 
      WHERE token = '${token}' 
      AND datetime(expires_at) > datetime('now')
    `);

    if (sessionQuery.length === 0 || sessionQuery[0].values.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Session expired"
      });
    }

    req.user = decoded;
    req.token = token;
    
    next();
  } catch (err) {
    res.status(401).json({
      success: false,
      message: "Invalid token"
    });
  }
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions"
      });
    }
    next();
  };
};

module.exports = { verifyToken, requireRole };
