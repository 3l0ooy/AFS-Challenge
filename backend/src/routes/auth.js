const express    = require('express');
const rateLimit  = require('express-rate-limit');
const { register, login, getMe } = require('../controllers/authController');
const { authenticate }           = require('../middleware/auth');
const { validate, registerSchema, loginSchema } = require('../middleware/validate');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max:      20,
  message:  { success: false, message: 'Too many attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders:   false,
});

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login',    authLimiter, validate(loginSchema),    login);
router.get('/me',        authenticate, getMe);

module.exports = router;
