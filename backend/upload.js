// Photo upload settings (multer) and the permission guard that runs BEFORE the file is saved
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const pool = require('../db');
const { httpError, ah } = require('./auth');

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) =>
    cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase())   // random name
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },                 // 2 MB
  fileFilter: (req, file, cb) =>
    ALLOWED.includes(file.mimetype)
      ? cb(null, true)
      : cb(httpError(400, 'Only JPG, PNG or WEBP images are allowed'))
});

// Visit must exist, its date must have passed, and the student must be a registered participant
const participantGuard = ah(async (req, res, next) => {
  const [[visit]] = await pool.query('SELECT * FROM field_visits WHERE visit_id = ?', [req.params.id]);
  if (!visit) throw httpError(404, 'Visit not found');
  const today = new Date().toISOString().slice(0, 10);
  if (visit.visit_date > today) throw httpError(400, 'Memories can be added after the visit date');
  const [[reg]] = await pool.query(
    "SELECT 1 AS ok FROM registrations WHERE visit_id = ? AND student_id = ? AND status = 'Registered'",
    [visit.visit_id, req.session.user.user_id]);
  if (!reg) throw httpError(403, 'Only registered participants can add memories');
  next();
});

module.exports = { upload, participantGuard };
