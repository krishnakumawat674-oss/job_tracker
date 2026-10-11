const jwt = require('jsonwebtoken');

const authMiddleWare = (req, res, next) => {
  try {
    const accessToken = req.cookies?.accessToken;

   if (!accessToken) {
  return res.status(401).json({
    message: "Authentication required.",
    success: false,
  });
}

    const decoded = jwt.verify(
      accessToken,
      process.env.ACCESS_TOKEN_SECRET
    );

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Your session is invalid or has expired. Please log in again.",
      success: false,
    });
  }
};

module.exports = authMiddleWare;
