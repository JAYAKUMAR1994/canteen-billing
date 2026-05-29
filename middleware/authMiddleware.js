const jwt = require("jsonwebtoken");

function authenticate(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authorization token missing" });
  }

  const token = authorization.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

function authorize(allowedRoles = []) {
  return (req, res, next) => {
    if (!allowedRoles.length || allowedRoles.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json({ error: "Forbidden: insufficient permissions" });
  };
}

module.exports = {
  authenticate,
  authorize,
};
