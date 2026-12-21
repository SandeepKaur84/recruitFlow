import jwt from "jsonwebtoken";

const isLoggedIn = (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "JWT secret is not configured.",
      });
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid token.",
    });
  }
};

const allowRoles = (...roles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required.",
        });
      }

      if (!roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to access this resource.",
        });
      }

      return next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Authorization check failed.",
      });
    }
  };
};

const isAdmin = allowRoles("admin");
const isRecruiter = allowRoles("recruiter");
const isUser = allowRoles("user");

export { isLoggedIn, allowRoles, isAdmin, isRecruiter, isUser };