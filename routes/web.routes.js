const express = require('express');
const ctrl = require('../controllers/student.web.controller');
const { validateIdParam } = require('../middleware/validate');

const router = express.Router();

router.get('/', ctrl.dashboard);
router.get('/students', (req, res) => res.redirect(301, '/'));
router.get('/students/new', ctrl.newForm);
router.post('/students', ctrl.create);
router.get('/students/:id', validateIdParam, ctrl.show);
router.get('/students/:id/edit', validateIdParam, ctrl.editForm);
router.post('/students/:id/update', validateIdParam, ctrl.update);
router.post('/students/:id/delete', validateIdParam, ctrl.remove);

module.exports = router;
