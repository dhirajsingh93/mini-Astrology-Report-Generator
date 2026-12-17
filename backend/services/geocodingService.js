const axios = require('axios');
const { find: findTimezone } = require('geo-tz');

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

/**
 * Computes the UTC offset in decimal hours (e.g., 5.5, -4, 0) for an IANA timezone
 * at a specific date/time (YYYY-MM-DD, HH:MM).
 */
const getUtcOffsetHours = (ianaZone, dateStr, timeStr = '12:00') => {
  if (!ianaZone) return null;

  try {
    const [year, month, day] = (dateStr || '').split('-').map(Number);
    const [hours, minutes] = (timeStr || '12:00').split(':').map(Number);

    const probeDate =
      year && month && day
        ? new Date(Date.UTC(year, month - 1, day, Number.isFinite(hours) ? hours : 12, Number.isFinite(minutes) ? minutes : 0))
        : new Date();

    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: ianaZone,
      timeZoneName: 'longOffset',
    }).formatToParts(probeDate);

    const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value || '';
    if (tzPart === 'GMT' || tzPart === 'UTC') {
      return 0;
    }

    const match = tzPart.match(/^GMT([+-])(\d{2}):(\d{2})$/);
    if (match) {
      const sign = match[1] === '-' ? -1 : 1;
      const offsetHours = parseInt(match[2], 10);
      const offsetMinutes = parseInt(match[3], 10);
      return Number((sign * (offsetHours + offsetMinutes / 60)).toFixed(2));
    }

    return null;
  } catch {
    return null;
  }
};

/**
 * Resolves an IANA timezone name and UTC offset from geographic coordinates.
 */
const resolveTimezoneFromCoords = (latitude, longitude, dateStr, timeStr) => {
  try {
    const zones = findTimezone(latitude, longitude);
    const timezoneName = Array.isArray(zones) && zones.length > 0 ? zones[0] : '';
    const offsetHours = timezoneName ? getUtcOffsetHours(timezoneName, dateStr, timeStr) : null;

    return {
      timezoneName,
      timezoneOffset: offsetHours,
    };
  } catch {
    return {
      timezoneName: '',
      timezoneOffset: null,
    };
  }
};

/**
 * Searches OpenStreetMap Nominatim for birth locations and attaches coordinates + timezone info.
 */
const searchLocations = async (query, dateStr = '', timeStr = '12:00') => {
  const trimmed = (query || '').trim();
  if (trimmed.length < 2) {
    const error = new Error('Please enter at least 2 characters to search for a location.');
    error.statusCode = 400;
    throw error;
  }

  try {
    const response = await axios.get(NOMINATIM_URL, {
      params: {
        q: trimmed,
        format: 'jsonv2',
        addressdetails: 1,
        limit: 6,
      },
      headers: {
        'User-Agent': 'AstroVerse-ReportGenerator/1.0 (https://astroverse.local)',
        'Accept-Language': 'en',
      },
      timeout: 10000,
    });

    if (!Array.isArray(response.data)) {
      return [];
    }

    return response.data
      .map((item) => {
        const latitude = parseFloat(item.lat);
        const longitude = parseFloat(item.lon);

        if (
          !Number.isFinite(latitude) ||
          !Number.isFinite(longitude) ||
          latitude < -90 ||
          latitude > 90 ||
          longitude < -180 ||
          longitude > 180
        ) {
          return null;
        }

        const addr = item.address || {};
        const city =
          addr.city ||
          addr.town ||
          addr.village ||
          addr.municipality ||
          addr.county ||
          '';
        const state = addr.state || addr.region || '';
        const country = addr.country || '';

        const tzInfo = resolveTimezoneFromCoords(latitude, longitude, dateStr, timeStr);

        return {
          placeId: String(item.place_id),
          displayName: item.display_name,
          shortName: [city, state, country].filter(Boolean).join(', ') || item.display_name,
          city,
          state,
          country,
          latitude: Number(latitude.toFixed(6)),
          longitude: Number(longitude.toFixed(6)),
          timezoneName: tzInfo.timezoneName,
          timezoneOffset: tzInfo.timezoneOffset,
        };
      })
      .filter(Boolean);
  } catch (err) {
    if (err.code === 'ECONNABORTED') {
      const timeoutError = new Error('Location lookup service timed out. Please try again.');
      timeoutError.statusCode = 504;
      throw timeoutError;
    }

    const serviceError = new Error('Unable to reach location geocoding service. Please try again.');
    serviceError.statusCode = 502;
    throw serviceError;
  }
};

module.exports = {
  searchLocations,
  resolveTimezoneFromCoords,
  getUtcOffsetHours,
};
