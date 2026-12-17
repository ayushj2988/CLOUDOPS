const AppError = require('./AppError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validates and normalises student input.
 * Returns { errors, values }. `errors` is an object keyed by field name.
 */
function validateStudentInput(body = {}) {
  const errors = {};
  const str = (v) => (typeof v === 'string' ? v.trim() : v === undefined || v === null ? '' : String(v).trim());

  const name = str(body.name);
  const email = str(body.email).toLowerCase();
  const course = str(body.course);
  const marksRaw = body.marks;

  if (!name) errors.name = 'Name is required.';
  else if (name.length > 100) errors.name = 'Name must be 100 characters or fewer.';

  if (!email) errors.email = 'Email is required.';
  else if (email.length > 254 || !EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';

  if (!course) errors.course = 'Course is required.';
  else if (course.length > 100) errors.course = 'Course must be 100 characters or fewer.';

  let marks;
  if (marksRaw === undefined || marksRaw === null || String(marksRaw).trim() === '') {
    errors.marks = 'Marks are required.';
  } else if (typeof marksRaw === 'boolean' || (typeof marksRaw !== 'number' && typeof marksRaw !== 'string')) {
    errors.marks = 'Marks must be a number.';
  } else {
    marks = Number(String(marksRaw).trim());
    if (!Number.isFinite(marks)) errors.marks = 'Marks must be a number.';
    else if (marks < 0 || marks > 100) errors.marks = 'Marks must be between 0 and 100.';
  }

  return { errors, values: { name, email, course, marks } };
}

/** Express middleware for API routes: rejects invalid bodies with 400. */
function validateStudentBody(req, res, next) {
  const { errors, values } = validateStudentInput(req.body);
  if (Object.keys(errors).length) {
    return next(new AppError('Validation failed', 400, errors));
  }
  req.studentData = values;
  next();
}

/** Parses :id as a positive 32-bit integer. */
function parseId(value) {
  if (!/^\d+$/.test(String(value))) return null;
  const id = Number(value);
  return id >= 1 && id <= 2147483647 ? id : null;
}

function validateIdParam(req, res, next) {
  const id = parseId(req.params.id);
  if (id === null) return next(new AppError('Student ID must be a positive integer.', 400));
  req.studentId = id;
  next();
}

module.exports = { validateStudentInput, validateStudentBody, validateIdParam, parseId };
