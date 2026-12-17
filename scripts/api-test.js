/*
 * End-to-end API check. Start the server first (npm start), then run:
 *   npm run test:api
 * Optional: BASE_URL=http://localhost:3000 npm run test:api
 * Creates its own records and removes them again.
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000';
let failed = 0;

async function call(method, path, body, raw) {
  const res = await fetch(BASE + path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
    body: raw !== undefined ? raw : body !== undefined ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await res.json(); } catch (e) { /* non-JSON */ }
  return { status: res.status, json };
}

function check(label, cond, extra) {
  if (cond) console.log(`  PASS  ${label}`);
  else { failed++; console.log(`  FAIL  ${label}`, extra ? JSON.stringify(extra) : ''); }
}

(async () => {
  const stamp = Date.now();
  const good = { name: 'Test Student', email: `test.${stamp}@example.com`, course: 'Test Course', marks: 85.5 };

  console.log('Create');
  let r = await call('POST', '/api/students', good);
  check('POST valid student -> 201', r.status === 201 && r.json.data.id, r);
  const id = r.json && r.json.data && r.json.data.id;

  console.log('Read');
  r = await call('GET', '/api/students');
  check('GET all -> 200 with created student', r.status === 200 && r.json.data.some((s) => s.id === id), r);
  r = await call('GET', `/api/students/${id}`);
  check('GET by id -> 200', r.status === 200 && r.json.data.email === good.email, r);
  r = await call('GET', `/api/students?q=${encodeURIComponent('test.' + stamp)}`);
  check('Search by email -> finds student', r.status === 200 && r.json.count === 1, r);
  r = await call('GET', `/api/students?q=${id}`);
  check('Search by ID -> finds student', r.json.data.some((s) => s.id === id), r);
  r = await call('GET', `/api/students?course=${encodeURIComponent('Test Course')}`);
  check('Filter by course -> finds student', r.json.data.some((s) => s.id === id), r);

  console.log('Update');
  r = await call('PUT', `/api/students/${id}`, { ...good, name: 'Updated Student', marks: 91 });
  check('PUT valid -> 200 and changed', r.status === 200 && r.json.data.name === 'Updated Student' && r.json.data.marks === 91, r);

  console.log('Edge cases');
  r = await call('POST', '/api/students', good);
  check('Duplicate email -> 409', r.status === 409, r);
  r = await call('POST', '/api/students', { ...good, email: 'not-an-email' });
  check('Invalid email -> 400', r.status === 400 && r.json.error.details.email, r);
  r = await call('POST', '/api/students', { ...good, marks: -1 });
  check('Marks below 0 -> 400', r.status === 400 && r.json.error.details.marks, r);
  r = await call('POST', '/api/students', { ...good, marks: 101 });
  check('Marks above 100 -> 400', r.status === 400 && r.json.error.details.marks, r);
  r = await call('POST', '/api/students', { ...good, marks: 'abc' });
  check('Non-numeric marks -> 400', r.status === 400, r);
  r = await call('POST', '/api/students', {});
  check('Missing required fields -> 400 for all', r.status === 400 && Object.keys(r.json.error.details).length === 4, r);
  r = await call('POST', '/api/students', undefined, '{bad json');
  check('Malformed JSON -> 400', r.status === 400, r);
  r = await call('GET', '/api/students/99999999');
  check('GET missing ID -> 404', r.status === 404, r);
  r = await call('PUT', '/api/students/99999999', good);
  check('PUT missing ID -> 404', r.status === 404, r);
  r = await call('DELETE', '/api/students/99999999');
  check('DELETE missing ID -> 404', r.status === 404, r);
  r = await call('GET', '/api/students/abc');
  check('Non-numeric ID -> 400', r.status === 400, r);

  console.log('Delete');
  r = await call('DELETE', `/api/students/${id}`);
  check('DELETE -> 200', r.status === 200, r);
  r = await call('GET', `/api/students/${id}`);
  check('GET after delete -> 404', r.status === 404, r);

  console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
