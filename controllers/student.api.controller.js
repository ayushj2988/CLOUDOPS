const service = require('../services/student.service');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.list = wrap(async (req, res) => {
  const students = await service.list({ q: req.query.q, course: req.query.course });
  res.json({ success: true, count: students.length, data: students });
});

exports.get = wrap(async (req, res) => {
  const student = await service.getById(req.studentId);
  res.json({ success: true, data: student });
});

exports.create = wrap(async (req, res) => {
  const student = await service.create(req.studentData);
  res.status(201).location(`/api/students/${student.id}`).json({
    success: true,
    message: 'Student created successfully.',
    data: student,
  });
});

exports.update = wrap(async (req, res) => {
  const student = await service.update(req.studentId, req.studentData);
  res.json({ success: true, message: 'Student updated successfully.', data: student });
});

exports.remove = wrap(async (req, res) => {
  const student = await service.remove(req.studentId);
  res.json({ success: true, message: 'Student deleted successfully.', data: student });
});

exports.wrap = wrap;
