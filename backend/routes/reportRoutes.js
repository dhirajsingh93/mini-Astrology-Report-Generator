const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const {
  geocodeLocation,
  resolveTimezoneOffset,
  generateReport,
  getUserReports,
  getReportById,
  deleteReport,
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const generateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 30 : 120,
  skipFailedRequests: true,
  keyGenerator: (req) => req.user?._id?.toString() || 'anonymous',
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Report generation rate limit reached. Please try again shortly.',
  },
});

const generateValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters.'),
  body('dateOfBirth')
    .trim()
    .notEmpty()
    .withMessage('Date of birth is required.')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date of birth must be in YYYY-MM-DD format.'),
  body('timeOfBirth')
    .trim()
    .notEmpty()
    .withMessage('Time of birth is required.')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/)
    .withMessage('Time of birth must be a valid 24-hour time (HH:MM).'),
  body('placeOfBirth')
    .trim()
    .notEmpty()
    .withMessage('Place of birth is required.')
    .isLength({ min: 2, max: 250 })
    .withMessage('Place of birth must be between 2 and 250 characters.'),
  body('latitude')
    .notEmpty()
    .withMessage('Latitude is required. Please confirm a location.')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90.'),
  body('longitude')
    .notEmpty()
    .withMessage('Longitude is required. Please confirm a location.')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180.'),
  body('timezone')
    .notEmpty()
    .withMessage('Timezone offset is required.')
    .isFloat({ min: -12, max: 14 })
    .withMessage('Timezone offset must be between -12 and +14.'),
  body('ayanamsha')
    .optional()
    .isIn(['lahiri', 'raman', 'kp', 'sayana'])
    .withMessage('Ayanamsha must be one of lahiri, raman, kp, or sayana.'),
  body('observationPoint')
    .optional()
    .isIn(['topocentric', 'geocentric'])
    .withMessage('Observation point must be topocentric or geocentric.'),
];

router.use(protect);

router.get('/geocode', geocodeLocation);
router.get('/timezone-offset', resolveTimezoneOffset);
router.post('/generate', generateLimiter, generateValidation, generateReport);
router.get('/', getUserReports);
router.get('/:id', getReportById);
router.delete('/:id', deleteReport);

module.exports = router;
