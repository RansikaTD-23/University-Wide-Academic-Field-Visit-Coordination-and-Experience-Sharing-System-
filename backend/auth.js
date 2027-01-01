// Small helpers used by every route

// An error that carries an HTTP status code
const httpError = (status, message) => Object.assign(new Error(message), { status });

// Lets an async route send its errors to the error handler (works in Express 4 and 5)
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// The user must be logged in
function requireLogin(req, res, next) {
  if (!req.session.user) return next(httpError(401, 'Please log in'));
  next();
}

// The user must be logged in AND have one of these roles
const requireRole = (...roles) => (req, res, next) => {
  const user = req.session.user;
  if (!user) return next(httpError(401, 'Please log in'));
  if (!roles.includes(user.role)) return next(httpError(403, 'You are not allowed to do this'));
  next();
};

module.exports = { httpError, ah, requireLogin, requireRole };
