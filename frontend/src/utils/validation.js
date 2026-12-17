export const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test((email || '').trim());

export const validateRegistrationForm = ({ name, email, password, confirmPassword }) => {
  const errors = {};

  if (!name || name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  if (!email || !isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password || password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};

  if (!email || !isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
};

export const validateBirthDetailsForm = ({
  fullName,
  dateOfBirth,
  timeOfBirth,
  selectedLocation,
  timezone,
}) => {
  const errors = {};

  if (!fullName || fullName.trim().length < 2) {
    errors.fullName = 'Please enter a full name (at least 2 characters).';
  }

  if (!dateOfBirth || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
    errors.dateOfBirth = 'Please select a valid date of birth.';
  } else {
    const [year, month, day] = dateOfBirth.split('-').map(Number);
    const parsedDate = new Date(Date.UTC(year, month - 1, day));
    if (
      parsedDate.getUTCFullYear() !== year ||
      parsedDate.getUTCMonth() !== month - 1 ||
      parsedDate.getUTCDate() !== day
    ) {
      errors.dateOfBirth = 'Please enter a valid calendar date.';
    }
  }

  if (!timeOfBirth || !/^([01]\d|2[0-3]):([0-5]\d)$/.test(timeOfBirth)) {
    errors.timeOfBirth = 'Please select a valid time of birth (24-hour HH:MM).';
  }

  if (!errors.dateOfBirth && !errors.timeOfBirth && timezone !== '' && timezone !== null) {
    const [year, month, day] = dateOfBirth.split('-').map(Number);
    const [hours, minutes] = timeOfBirth.split(':').map(Number);
    const tzNum = Number(timezone);
    if (Number.isFinite(tzNum)) {
      const birthUtcMs = Date.UTC(year, month - 1, day, hours, minutes) - tzNum * 3600000;
      if (birthUtcMs > Date.now() + 60000) {
        errors.dateOfBirth = 'Birth date and time cannot be in the future.';
      }
    }
  }

  if (
    !selectedLocation ||
    !Number.isFinite(Number(selectedLocation.latitude)) ||
    !Number.isFinite(Number(selectedLocation.longitude))
  ) {
    errors.placeOfBirth = 'Please search and confirm a birth location with valid coordinates.';
  }

  const tz = Number(timezone);
  if (timezone === '' || timezone === null || !Number.isFinite(tz) || tz < -12 || tz > 14) {
    errors.timezone = 'Please select or enter a valid UTC timezone offset (-12 to +14).';
  }

  return errors;
};
