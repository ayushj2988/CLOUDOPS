const express = require('express');
const ctrl = require('../controllers/student.api.controller');
const { validateStudentBody, validateIdParam } = require('../middleware/validate');

const router = express.Router();

router.get('/students', ctrl.list);
router.get('/students/:id', validateIdParam, ctrl.get);
router.post('/students', validateStudentBody, ctrl.create);
router.put('/students/:id', validateIdParam, validateStudentBody, ctrl.update);
router.delete('/students/:id', validateIdParam, ctrl.remove);

module.exports = router;
