const service = require('../services/student.service');
const AppError = require('../middleware/AppError');
const { validateStudentInput } = require('../middleware/validate');
const { wrap } = require('./student.api.controller');

const FLASH = {
  created: 'Student added successfully.',
  updated: 'Student updated successfully.',
  deleted: 'Student deleted successfully.',
};

const blank = { name: '', email: '', course: '', marks: '' };

exports.dashboard = wrap(async (req, res) => {
  const q = (req.query.q || '').toString().trim();
  const course = (req.query.course || '').toString().trim();
  const [students, stats, courses] = await Promise.all([
    service.list({ q, course }),
    service.stats(),
    service.listCourses(),
  ]);
  res.render('dashboard', {
    title: 'Dashboard',
    active: 'dashboard',
    students,
    stats,
    courses,
    q,
    course,
    success: FLASH[req.query.success] || null,
  });
});

exports.newForm = wrap(async (req, res) => {
  res.render('students/form', {
    title: 'Add student',
    active: 'new',
    heading: 'Add student',
    action: '/students',
    submitLabel: 'Add student',
    cancelUrl: '/',
    student: blank,
    errors: {},
    courses: await service.listCourses(),
  });
});

exports.create = wrap(async (req, res) => {
  const { errors, values } = validateStudentInput(req.body);
  const rerender = async (errs) =>
    res.status(400).render('students/form', {
      title: 'Add student',
      active: 'new',
      heading: 'Add student',
      action: '/students',
      submitLabel: 'Add student',
      cancelUrl: '/',
      student: { ...values, marks: req.body.marks ?? '' },
      errors: errs,
      courses: await service.listCourses(),
    });

  if (Object.keys(errors).length) return rerender(errors);
  try {
    await service.create(values);
  } catch (err) {
    if (err instanceof AppError && err.status === 409) return rerender(err.details);
    throw err;
  }
  res.redirect('/?success=created');
});

exports.show = wrap(async (req, res) => {
  const student = await service.getById(req.studentId);
  res.render('students/show', { title: student.name, active: '', student });
});

exports.editForm = wrap(async (req, res) => {
  const student = await service.getById(req.studentId);
  res.render('students/form', {
    title: 'Edit student',
    active: '',
    heading: `Edit student #${student.id}`,
    action: `/students/${student.id}/update`,
    submitLabel: 'Save changes',
    cancelUrl: `/students/${student.id}`,
    student,
    errors: {},
    courses: await service.listCourses(),
  });
});

exports.update = wrap(async (req, res) => {
  const id = req.studentId;
  await service.getById(id); // 404 if missing
  const { errors, values } = validateStudentInput(req.body);
  const rerender = async (errs) =>
    res.status(400).render('students/form', {
      title: 'Edit student',
      active: '',
      heading: `Edit student #${id}`,
      action: `/students/${id}/update`,
      submitLabel: 'Save changes',
      cancelUrl: `/students/${id}`,
      student: { ...values, marks: req.body.marks ?? '' },
      errors: errs,
      courses: await service.listCourses(),
    });

  if (Object.keys(errors).length) return rerender(errors);
  try {
    await service.update(id, values);
  } catch (err) {
    if (err instanceof AppError && err.status === 409) return rerender(err.details);
    throw err;
  }
  res.redirect('/?success=updated');
});

exports.remove = wrap(async (req, res) => {
  await service.remove(req.studentId);
  res.redirect('/?success=deleted');
});
