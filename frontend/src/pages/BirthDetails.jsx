import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Calendar,
  Clock,
  MapPin,
  Search,
  CheckCircle2,
  Globe2,
  Sparkles,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import ErrorMessage from '../components/ErrorMessage';
import {
  generateAstrologyReport,
  getTimezoneOffsetForZone,
  searchBirthLocations,
} from '../services/astrologyService';
import { validateBirthDetailsForm } from '../utils/validation';
import { formatTimezoneOffset } from '../utils/astrologyParser';

const COMMON_TIMEZONE_OFFSETS = [
  { label: 'UTC-11:00 (Midway / Niue)', value: -11 },
  { label: 'UTC-10:00 (Honolulu / Hawaii)', value: -10 },
  { label: 'UTC-09:00 (Anchorage / Alaska)', value: -9 },
  { label: 'UTC-08:00 (Los Angeles / Pacific Standard)', value: -8 },
  { label: 'UTC-07:00 (Denver / Pacific Daylight)', value: -7 },
  { label: 'UTC-06:00 (Chicago / Central Standard)', value: -6 },
  { label: 'UTC-05:00 (New York / Eastern Standard)', value: -5 },
  { label: 'UTC-04:00 (New York EDT / Atlantic)', value: -4 },
  { label: 'UTC-03:00 (Sao Paulo / Buenos Aires)', value: -3 },
  { label: 'UTC+00:00 (London / UTC)', value: 0 },
  { label: 'UTC+01:00 (Paris / Berlin / London BST)', value: 1 },
  { label: 'UTC+02:00 (Cairo / Athens / Berlin CEST)', value: 2 },
  { label: 'UTC+03:00 (Istanbul / Nairobi / Riyadh)', value: 3 },
  { label: 'UTC+03:30 (Tehran)', value: 3.5 },
  { label: 'UTC+04:00 (Dubai / Baku)', value: 4 },
  { label: 'UTC+04:30 (Kabul)', value: 4.5 },
  { label: 'UTC+05:00 (Karachi / Tashkent)', value: 5 },
  { label: 'UTC+05:30 (India / Sri Lanka)', value: 5.5 },
  { label: 'UTC+05:45 (Kathmandu)', value: 5.75 },
  { label: 'UTC+06:00 (Dhaka / Almaty)', value: 6 },
  { label: 'UTC+06:30 (Yangon)', value: 6.5 },
  { label: 'UTC+07:00 (Bangkok / Jakarta)', value: 7 },
  { label: 'UTC+08:00 (Singapore / Beijing / Perth)', value: 8 },
  { label: 'UTC+09:00 (Tokyo / Seoul)', value: 9 },
  { label: 'UTC+09:30 (Adelaide ACST)', value: 9.5 },
  { label: 'UTC+10:00 (Sydney / Melbourne AEST)', value: 10 },
  { label: 'UTC+11:00 (Sydney AEDT / Noumea)', value: 11 },
  { label: 'UTC+12:00 (Auckland NZST)', value: 12 },
  { label: 'UTC+13:00 (Auckland NZDT)', value: 13 },
];

export default function BirthDetails() {
  const navigate = useNavigate();

  const todayStr = new Date().toISOString().split('T')[0];

  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [timeOfBirth, setTimeOfBirth] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [locationResults, setLocationResults] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [timezone, setTimezone] = useState('');
  const [timezoneName, setTimezoneName] = useState('');
  const [ayanamsha, setAyanamsha] = useState('lahiri');
  const [observationPoint, setObservationPoint] = useState('topocentric');

  const [lookingUpLocation, setLookingUpLocation] = useState(false);
  const [locationSearchError, setLocationSearchError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [generating, setGenerating] = useState(false);

  const handleLookupLocation = async () => {
    const trimmed = locationQuery.trim();
    if (trimmed.length < 2) {
      setLocationSearchError('Please enter at least 2 characters (e.g., London, Tokyo, New York).');
      return;
    }

    setLookingUpLocation(true);
    setLocationSearchError('');
    setLocationResults([]);

    try {
      const results = await searchBirthLocations(trimmed, dateOfBirth, timeOfBirth);
      if (results.length === 0) {
        setLocationSearchError(
          'No matching locations found. Try including city and country (e.g., "Austin, Texas, USA").'
        );
      } else {
        setLocationResults(results);
      }
    } catch (err) {
      setLocationSearchError(
        err.friendlyMessage || 'Location lookup failed. Please try again.'
      );
    } finally {
      setLookingUpLocation(false);
    }
  };

  const handleSelectLocation = async (loc) => {
    setSelectedLocation(loc);
    setLocationQuery(loc.displayName);
    setLocationResults([]);
    setFieldErrors((prev) => ({ ...prev, placeOfBirth: '', timezone: '' }));

    if (loc.timezoneName) {
      setTimezoneName(loc.timezoneName);
      if (loc.timezoneOffset !== null && loc.timezoneOffset !== undefined) {
        setTimezone(String(loc.timezoneOffset));
      } else {
        try {
          const tzRes = await getTimezoneOffsetForZone(loc.timezoneName, dateOfBirth, timeOfBirth);
          if (tzRes.timezoneOffset !== null && tzRes.timezoneOffset !== undefined) {
            setTimezone(String(tzRes.timezoneOffset));
          }
        } catch {
          // User can still choose timezone manually
        }
      }
    }
  };

  const refreshTimezoneForBirthDate = async (newDate, newTime) => {
    if (!selectedLocation?.timezoneName) return;
    try {
      const tzRes = await getTimezoneOffsetForZone(
        selectedLocation.timezoneName,
        newDate,
        newTime || '12:00'
      );
      if (tzRes.timezoneOffset !== null && tzRes.timezoneOffset !== undefined) {
        setTimezone(String(tzRes.timezoneOffset));
      }
    } catch {
      // Keep current selection if lookup fails
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const errors = validateBirthDetailsForm({
      fullName,
      dateOfBirth,
      timeOfBirth,
      selectedLocation,
      timezone,
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setGenerating(true);

    try {
      const report = await generateAstrologyReport({
        fullName: fullName.trim(),
        dateOfBirth,
        timeOfBirth,
        placeOfBirth: selectedLocation.displayName,
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        timezone: Number(timezone),
        timezoneName,
        ayanamsha,
        observationPoint,
      });

      navigate(`/report/${report._id}`);
    } catch (err) {
      setSubmitError(
        err.friendlyMessage ||
          'Failed to generate the astrology report. Please verify your details and try again.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const hasCustomOffset =
    timezone !== '' &&
    !COMMON_TIMEZONE_OFFSETS.some((opt) => Number(opt.value) === Number(timezone));

  return (
    <Sidebar>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-3xl mx-auto space-y-6"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B46A]">
            Birth Chart Generator
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-slate-100">
            Enter Birth Details
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Provide accurate birth time and confirm your global birth coordinates to generate a
            real astronomical report.
          </p>
        </div>

        <ErrorMessage
          message={submitError}
          onDismiss={() => setSubmitError('')}
        />

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Section 1: Subject Identity */}
          <section className="cosmic-glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-3">
              <User className="w-4 h-4 text-[#D8B46A]" />
              <h2 className="font-display text-xl font-semibold text-slate-100">
                1. Subject Identity
              </h2>
            </div>

            <div>
              <label htmlFor="fullName" className="block text-xs font-medium text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
                }}
                placeholder="e.g. Sophia Sterling"
                className="cosmic-input"
                required
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.fullName}</p>
              )}
            </div>
          </section>

          {/* Section 2: Date & Time of Birth */}
          <section className="cosmic-glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-3">
              <Calendar className="w-4 h-4 text-[#D8B46A]" />
              <h2 className="font-display text-xl font-semibold text-slate-100">
                2. Date & Time of Birth
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="dateOfBirth"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Date of Birth
                </label>
                <div className="relative">
                  <input
                    id="dateOfBirth"
                    type="date"
                    max={todayStr}
                    value={dateOfBirth}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDateOfBirth(val);
                      if (fieldErrors.dateOfBirth) {
                        setFieldErrors((p) => ({ ...p, dateOfBirth: '' }));
                      }
                      refreshTimezoneForBirthDate(val, timeOfBirth);
                    }}
                    className="cosmic-input"
                    required
                  />
                </div>
                {fieldErrors.dateOfBirth && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.dateOfBirth}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="timeOfBirth"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Time of Birth (24-hour local time)
                </label>
                <div className="relative">
                  <input
                    id="timeOfBirth"
                    type="time"
                    value={timeOfBirth}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTimeOfBirth(val);
                      if (fieldErrors.timeOfBirth) {
                        setFieldErrors((p) => ({ ...p, timeOfBirth: '' }));
                      }
                      refreshTimezoneForBirthDate(dateOfBirth, val);
                    }}
                    className="cosmic-input"
                    required
                  />
                </div>
                {fieldErrors.timeOfBirth && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.timeOfBirth}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section 3: Place of Birth & Geocoding Confirmation */}
          <section className="cosmic-glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-3">
              <MapPin className="w-4 h-4 text-[#D8B46A]" />
              <h2 className="font-display text-xl font-semibold text-slate-100">
                3. Place of Birth & Coordinate Confirmation
              </h2>
            </div>

            <div>
              <label
                htmlFor="locationQuery"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Search City, Region, or Country
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="locationQuery"
                  type="text"
                  value={locationQuery}
                  onChange={(e) => {
                    setLocationQuery(e.target.value);
                    if (selectedLocation && e.target.value !== selectedLocation.displayName) {
                      setSelectedLocation(null);
                    }
                    if (locationSearchError) setLocationSearchError('');
                    if (fieldErrors.placeOfBirth) {
                      setFieldErrors((p) => ({ ...p, placeOfBirth: '' }));
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleLookupLocation();
                    }
                  }}
                  placeholder="e.g. London, UK or New York, USA or Tokyo, Japan"
                  className="cosmic-input flex-1"
                />
                <button
                  type="button"
                  onClick={handleLookupLocation}
                  disabled={lookingUpLocation}
                  className="cosmic-btn-secondary shrink-0 px-5"
                >
                  {lookingUpLocation ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#D8B46A]" />
                      <span>Searching...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 text-[#D8B46A]" />
                      <span>Lookup Location</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Powered by OpenStreetMap Nominatim. Search and select a matching result below to
                confirm coordinates.
              </p>

              {locationSearchError && (
                <p className="mt-2 text-xs text-rose-400">{locationSearchError}</p>
              )}
              {fieldErrors.placeOfBirth && (
                <p className="mt-2 text-xs text-rose-400">{fieldErrors.placeOfBirth}</p>
              )}
            </div>

            {/* Candidate Location Results */}
            {locationResults.length > 0 && (
              <div className="rounded-xl border border-white/10 bg-[#090D1D] divide-y divide-white/[0.06] overflow-hidden">
                <div className="px-4 py-2 bg-white/[0.03] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Select Exact Birth Location
                </div>
                {locationResults.map((loc) => (
                  <button
                    key={loc.placeId}
                    type="button"
                    onClick={() => handleSelectLocation(loc)}
                    className="w-full text-left px-4 py-3 hover:bg-violet-500/10 transition-colors flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-100">{loc.shortName}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{loc.displayName}</p>
                    </div>
                    <div className="text-right shrink-0 text-[11px] font-mono text-[#EAD19A]">
                      <div>
                        {loc.latitude}°, {loc.longitude}°
                      </div>
                      {loc.timezoneOffset !== null && (
                        <div className="text-slate-400 mt-0.5">
                          {formatTimezoneOffset(loc.timezoneOffset)}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Confirmed Location Card */}
            {selectedLocation && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    Confirmed Geographical Coordinates
                  </p>
                  <p className="text-sm text-slate-100 mt-1">{selectedLocation.displayName}</p>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs font-mono text-slate-300">
                    <span>Lat: {selectedLocation.latitude}°</span>
                    <span>Lon: {selectedLocation.longitude}°</span>
                    {timezoneName && <span>Zone: {timezoneName}</span>}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Section 4: Timezone & Calculation Settings */}
          <section className="cosmic-glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] pb-3">
              <Globe2 className="w-4 h-4 text-[#D8B46A]" />
              <h2 className="font-display text-xl font-semibold text-slate-100">
                4. Timezone & Ephemeris Configuration
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="timezone"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  UTC Timezone Offset for Birth Moment
                </label>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <select
                    id="timezone"
                    value={timezone}
                    onChange={(e) => {
                      setTimezone(e.target.value);
                      if (fieldErrors.timezone) setFieldErrors((p) => ({ ...p, timezone: '' }));
                    }}
                    className="cosmic-input"
                    required
                  >
                    <option value="">Select or confirm timezone offset...</option>
                    {hasCustomOffset && (
                      <option value={timezone}>
                        {formatTimezoneOffset(timezone)} ({timezoneName || 'Detected for birth location'})
                      </option>
                    )}
                    {COMMON_TIMEZONE_OFFSETS.map((opt) => (
                      <option key={opt.value} value={String(opt.value)}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                {timezoneName && timezone !== '' && (
                  <p className="mt-1.5 text-[11px] text-[#EAD19A]">
                    Auto-detected {formatTimezoneOffset(timezone)} from {timezoneName}
                    {dateOfBirth ? ` for ${dateOfBirth}` : ''}. Adjust above if historical local
                    time differed.
                  </p>
                )}
                {fieldErrors.timezone && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.timezone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ayanamsha"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Ayanamsha System
                </label>
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
                  <select
                    id="ayanamsha"
                    value={ayanamsha}
                    onChange={(e) => setAyanamsha(e.target.value)}
                    className="cosmic-input"
                  >
                    <option value="lahiri">Lahiri (Chitrapaksha Sidereal)</option>
                    <option value="raman">Raman</option>
                    <option value="kp">KP (Krishnamurti)</option>
                    <option value="sayana">Sayana (Tropical)</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="observationPoint"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Observation Point
                </label>
                <select
                  id="observationPoint"
                  value={observationPoint}
                  onChange={(e) => setObservationPoint(e.target.value)}
                  className="cosmic-input"
                >
                  <option value="topocentric">Topocentric (Surface Observer)</option>
                  <option value="geocentric">Geocentric (Earth Center)</option>
                </select>
              </div>
            </div>
          </section>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="cosmic-btn-secondary w-full sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={generating}
              className="cosmic-btn-primary w-full sm:w-auto px-8 py-3.5"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Computing Planetary Positions...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Astrology Report</span>
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </Sidebar>
  );
}
