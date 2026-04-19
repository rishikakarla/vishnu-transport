// Role-based access control middleware (unchanged API surface)
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Access denied. Role '${req.user.role}' is not authorized for this action.`,
    });
  }
  next();
};

const isStudent    = authorize('student');
const isCoordinator = authorize('coordinator', 'superadmin');
const isAccounts   = authorize('accounts', 'superadmin');
const isIncharge   = authorize('incharge', 'superadmin');
const isSuperAdmin = authorize('superadmin');
const isAdmin      = authorize('coordinator', 'accounts', 'incharge', 'superadmin');

module.exports = { authorize, isStudent, isCoordinator, isAccounts, isIncharge, isSuperAdmin, isAdmin };
