const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Report = require('../models/Report');
const { fetchPlanetaryChart } = require('../services/astrologyService');
const { searchLocations, getUtcOffsetHours } = require('../services/geocodingService');

const formatValidationError = (req) => {
  const result = validationResult(req);
  if (result.isEmpty()) return null;

  const formatted = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));
  const error = new Error(formatted[0].message);
  error.statusCode = 400;
  error.errors = formatted;
  return error;
};

/**
 * Validates that the provided YYYY-MM-DD and HH:MM is a valid calendar date and not in the future.
 */
const validateBirthDateTime = (dateOfBirth, timeOfBirth, timezoneOffset) => {
  const [year, month, day] = dateOfBirth.split('-').map(Number);
  const [hours, minutes] = timeOfBirth.split(':').map(Number);

  const checkDate = new Date(Date.UTC(year, month - 1, day));
  if (
    checkDate.getUTCFullYear() !== year ||
    checkDate.getUTCMonth() !== month - 1 ||
    checkDate.getUTCDate() !== day
  ) {
    const err = new Error('Please enter a valid calendar date for Date of Birth.');
    err.statusCode = 400;
    throw err;
  }

  const offsetMs = Number(timezoneOffset) * 60 * 60 * 1000;
  const birthUtcMs = Date.UTC(year, month - 1, day, hours, minutes) - offsetMs;

  if (birthUtcMs > Date.now() + 60 * 1000) {
    const err = new Error('Date and time of birth cannot be in the future.');
    err.statusCode = 400;
    throw err;
  }
};

/**
 * GET /api/reports/geocode?q=...&date=...&time=...
 */
const geocodeLocation = async (req, res, next) => {
  try {
    const { q, date, time } = req.query;
    const locations = await searchLocations(q, date, time);

    res.status(200).json({
      success: true,
      locations,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/reports/timezone-offset?zone=...&date=...&time=...
 */
const resolveTimezoneOffset = async (req, res, next) => {
  try {
    const { zone, date, time } = req.query;
    if (!zone) {
      return res.status(400).json({
        success: false,
        message: 'Timezone name is required.',
      });
    }

    const offset = getUtcOffsetHours(String(zone), String(date || ''), String(time || '12:00'));
    if (offset === null) {
      return res.status(400).json({
        success: false,
        message: 'Could not compute UTC offset for the specified timezone.',
      });
    }

    res.status(200).json({
      success: true,
      timezoneName: zone,
      timezoneOffset: offset,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/reports/generate
 */
const generateReport = async (req, res, next) => {
  try {
    const validationErr = formatValidationError(req);
    if (validationErr) return next(validationErr);

    const {
      fullName,
      dateOfBirth,
      timeOfBirth,
      placeOfBirth,
      latitude,
      longitude,
      timezone,
      timezoneName = '',
      ayanamsha = 'lahiri',
      observationPoint = 'topocentric',
    } = req.body;

    validateBirthDateTime(dateOfBirth, timeOfBirth, timezone);

    // Call real Free Astrology API first; do not save anything if API fails
    const apiResponse = await fetchPlanetaryChart({
      dateOfBirth,
      timeOfBirth,
      latitude: Number(latitude),
      longitude: Number(longitude),
      timezone: Number(timezone),
      ayanamsha,
      observationPoint,
    });

    const report = await Report.create({
      userId: req.user._id,
      fullName: fullName.trim(),
      dateOfBirth,
      timeOfBirth,
      placeOfBirth: placeOfBirth.trim(),
      latitude: Number(latitude),
      longitude: Number(longitude),
      timezone: Number(timezone),
      timezoneName: String(timezoneName || '').trim(),
      ayanamsha,
      observationPoint,
      apiResponse,
    });

    res.status(201).json({
      success: true,
      report,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/reports
 */
const getUserReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/reports/:id
 */
const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report ID.',
      });
    }

    const report = await Report.findById(id).lean();
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Astrology report not found.',
      });
    }

    if (report.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this report.',
      });
    }

    res.status(200).json({
      success: true,
      report,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/reports/:id
 */
const deleteReport = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report ID.',
      });
    }

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Astrology report not found.',
      });
    }

    if (report.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this report.',
      });
    }

    await report.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Report deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  geocodeLocation,
  resolveTimezoneOffset,
  generateReport,
  getUserReports,
  getReportById,
  deleteReport,
};
