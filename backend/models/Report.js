const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [120, 'Full name cannot exceed 120 characters'],
    },
    dateOfBirth: {
      type: String,
      required: [true, 'Date of birth is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be YYYY-MM-DD'],
    },
    timeOfBirth: {
      type: String,
      required: [true, 'Time of birth is required'],
      match: [/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, 'Time of birth must be HH:MM or HH:MM:SS'],
    },
    placeOfBirth: {
      type: String,
      required: [true, 'Place of birth is required'],
      trim: true,
      maxlength: [250, 'Place of birth cannot exceed 250 characters'],
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90'],
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180'],
    },
    timezone: {
      type: Number,
      required: [true, 'Timezone offset is required'],
      min: [-12, 'Timezone offset must be between -12 and +14'],
      max: [14, 'Timezone offset must be between -12 and +14'],
    },
    timezoneName: {
      type: String,
      trim: true,
      default: '',
    },
    ayanamsha: {
      type: String,
      enum: ['lahiri', 'raman', 'kp', 'sayana'],
      default: 'lahiri',
    },
    observationPoint: {
      type: String,
      enum: ['topocentric', 'geocentric'],
      default: 'topocentric',
    },
    apiResponse: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'API response payload is required'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: true },
  }
);

reportSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
