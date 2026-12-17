const path = require('path');
const axios = require('axios');
const dotenv = require('dotenv');

const FREE_ASTROLOGY_PLANETS_URL = 'https://json.freeastrologyapi.com/planets';
const REQUEST_TIMEOUT_MS = 15000;

const resolveAstrologyApiKey = () => {
  let apiKey = (process.env.FREE_ASTRO_API_KEY || '').trim();
  if (!apiKey || apiKey === 'your_api_key') {
    dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });
    apiKey = (process.env.FREE_ASTRO_API_KEY || '').trim();
  }
  return apiKey;
};

/**
 * Parses YYYY-MM-DD and HH:MM(:SS) into exact numeric components required by Free Astrology API.
 */
const buildAstrologyPayload = ({
  dateOfBirth,
  timeOfBirth,
  latitude,
  longitude,
  timezone,
  ayanamsha = 'lahiri',
  observationPoint = 'topocentric',
}) => {
  const [year, month, date] = dateOfBirth.split('-').map((n) => parseInt(n, 10));
  const timeParts = timeOfBirth.split(':').map((n) => parseInt(n, 10));
  const hours = timeParts[0];
  const minutes = timeParts[1];
  const seconds = Number.isFinite(timeParts[2]) ? timeParts[2] : 0;

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(date) ||
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes)
  ) {
    const err = new Error('Invalid birth date or time format.');
    err.statusCode = 400;
    throw err;
  }

  const lat = Number(latitude);
  const lon = Number(longitude);
  const tz = Number(timezone);

  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    const err = new Error('Latitude must be a valid number between -90 and 90.');
    err.statusCode = 400;
    throw err;
  }

  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    const err = new Error('Longitude must be a valid number between -180 and 180.');
    err.statusCode = 400;
    throw err;
  }

  if (!Number.isFinite(tz) || tz < -12 || tz > 14) {
    const err = new Error('Timezone offset must be between -12 and +14.');
    err.statusCode = 400;
    throw err;
  }

  return {
    year,
    month,
    date,
    hours,
    minutes,
    seconds,
    latitude: lat,
    longitude: lon,
    timezone: tz,
    config: {
      observation_point: observationPoint,
      ayanamsha,
    },
  };
};

/**
 * Validates that the Free Astrology API response contains real planetary output.
 */
const validateAstrologyResponse = (data) => {
  if (!data || typeof data !== 'object') {
    return false;
  }

  if (data.statusCode && Number(data.statusCode) >= 400) {
    return false;
  }

  const output = data.output;
  if (!output) {
    return false;
  }

  if (Array.isArray(output)) {
    return output.length > 0 && typeof output[0] === 'object' && Object.keys(output[0]).length > 0;
  }

  if (typeof output === 'object') {
    return Object.keys(output).length > 0;
  }

  return false;
};

/**
 * Calls the official Free Astrology API legacy endpoint:
 * POST https://json.freeastrologyapi.com/planets
 * Does NOT retry automatically to avoid duplicate billable API calls.
 */
const fetchPlanetaryChart = async (birthDetails) => {
  const apiKey = resolveAstrologyApiKey();

  if (!apiKey || apiKey === 'your_api_key') {
    const err = new Error(
      'Astrology API key is not configured on the server. Please set FREE_ASTRO_API_KEY in backend/.env.'
    );
    err.statusCode = 503;
    throw err;
  }

  const payload = buildAstrologyPayload(birthDetails);

  try {
    const response = await axios.post(FREE_ASTROLOGY_PLANETS_URL, payload, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey.trim(),
      },
      timeout: REQUEST_TIMEOUT_MS,
    });

    const data = response.data;

    if (!validateAstrologyResponse(data)) {
      const apiMessage =
        data?.message || data?.error || 'Astrology API returned an unexpected or empty response.';
      const err = new Error(apiMessage);
      err.statusCode = 502;
      throw err;
    }

    return data;
  } catch (err) {
    if (err.statusCode) {
      throw err;
    }

    if (err.code === 'ECONNABORTED') {
      const timeoutErr = new Error(
        'The Astrology API request timed out. Please try again in a few moments.'
      );
      timeoutErr.statusCode = 504;
      throw timeoutErr;
    }

    if (err.response) {
      const status = err.response.status;
      const remoteMessage = err.response.data?.message || err.response.data?.error;

      if (status === 401 || status === 403) {
        const authErr = new Error(
          'Astrology API authentication failed. Please verify the configured FREE_ASTRO_API_KEY.'
        );
        authErr.statusCode = 502;
        throw authErr;
      }

      if (status === 429) {
        const rateErr = new Error(
          'Astrology API rate limit reached. Please wait a moment before generating another report.'
        );
        rateErr.statusCode = 429;
        throw rateErr;
      }

      if (status >= 400 && status < 500) {
        const clientErr = new Error(
          remoteMessage || 'Astrology API rejected the birth parameters provided.'
        );
        clientErr.statusCode = 400;
        throw clientErr;
      }

      const upstreamErr = new Error(
        remoteMessage || 'Astrology API service is temporarily unavailable.'
      );
      upstreamErr.statusCode = 502;
      throw upstreamErr;
    }

    console.error('Astrology API network failure:', err.message);
    const networkErr = new Error(
      'Unable to connect to the Astrology API service. Please check server network connectivity.'
    );
    networkErr.statusCode = 503;
    throw networkErr;
  }
};

module.exports = {
  fetchPlanetaryChart,
  buildAstrologyPayload,
  validateAstrologyResponse,
};
