const express = require('express');
const { getEligibilityForStudent } = require('../controllers/eligibilityController');

const router = express.Router();

router.get('/:studentId', getEligibilityForStudent);

module.exports = router;
