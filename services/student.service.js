const prisma = require('../prisma/client');
const AppError = require('../middleware/AppError');

function translateError(err) {
  if (err && err.code === 'P2002') {
    return new AppError('A student with this email already exists.', 409, {
      email: 'A student with this email already exists.',
    });
  }
  if (err && err.code === 'P2025') {
    return new AppError('Student not found.', 404);
  }
  return err;
}

function buildWhere({ q, course } = {}) {
  const where = {};
  const term = (q || '').trim();
  if (term) {
    const or = [
      { name: { contains: term, mode: 'insensitive' } },
      { email: { contains: term, mode: 'insensitive' } },
    ];
    if (/^\d{1,10}$/.test(term) && Number(term) <= 2147483647) or.push({ id: Number(term) });
    where.OR = or;
  }
  if (course && course.trim()) where.course = course.trim();
  return where;
}

async function list(filters = {}) {
  return prisma.student.findMany({ where: buildWhere(filters), orderBy: { id: 'asc' } });
}

async function getById(id) {
  const student = await prisma.student.findUnique({ where: { id } });
  if (!student) throw new AppError(`Student with ID ${id} not found.`, 404);
  return student;
}

async function create(data) {
  try {
    return await prisma.student.create({ data });
  } catch (err) {
    throw translateError(err);
  }
}

async function update(id, data) {
  try {
    return await prisma.student.update({ where: { id }, data });
  } catch (err) {
    if (err && err.code === 'P2025') throw new AppError(`Student with ID ${id} not found.`, 404);
    throw translateError(err);
  }
}

async function remove(id) {
  try {
    return await prisma.student.delete({ where: { id } });
  } catch (err) {
    if (err && err.code === 'P2025') throw new AppError(`Student with ID ${id} not found.`, 404);
    throw translateError(err);
  }
}

async function listCourses() {
  const rows = await prisma.student.findMany({
    distinct: ['course'],
    select: { course: true },
    orderBy: { course: 'asc' },
  });
  return rows.map((r) => r.course);
}

async function stats() {
  const [agg, courses] = await Promise.all([
    prisma.student.aggregate({ _count: { _all: true }, _avg: { marks: true } }),
    listCourses(),
  ]);
  return {
    totalStudents: agg._count._all,
    totalCourses: courses.length,
    averageMarks: agg._avg.marks,
  };
}

async function ping() {
  await prisma.$queryRaw`SELECT 1`;
}

module.exports = { list, getById, create, update, remove, listCourses, stats, ping };
