const roleCheck = (allowedRoles = []) => {
  return (req, res, next) => {
    const roleValue = req.body?.role || req.query?.role || req.headers["x-user-role"] || "";
    const role = String(roleValue).toLowerCase();

    if (!role) {
      return res.status(400).json({
        success: false,
        message: "Role is required. Send role in body (preferred), query, or x-user-role header."
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied for this role."
      });
    }

    req.role = role;
    next();
  };
};

module.exports = roleCheck;
