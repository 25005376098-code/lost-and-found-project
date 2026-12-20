const express = require('express');
const { body } = require('express-validator');
const { register, login, me, adminExists } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/admin-exists', adminExists);

router.post(
  '/register',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('role')
      .optional()
      .isIn(['student', 'admin'])
      .withMessage('Role must be student or admin.'),
    body('studentId')
      .if((value, { req }) => (req.body.role || 'student') !== 'admin')
      .trim()
      .notEmpty()
      .withMessage('Student ID is required.'),
    body('email')
      .trim()
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
      .withMessage('Enter a valid university email.'),
    body('department')
      .if((value, { req }) => (req.body.role || 'student') !== 'admin')
      .trim()
      .notEmpty()
      .withMessage('Department is required.'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters.')
  ],
  validate,
  register
);

router.post(
  '/login',
  [
    body('email')
      .trim()
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
      .withMessage('Enter a valid email.'),
    body('password').notEmpty().withMessage('Password is required.')
  ],
  validate,
  login
);

router.get('/me', protect, me);

module.exports = router;