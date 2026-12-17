export const ZODIAC_SIGNS = {
  1: { name: 'Aries', symbol: '♈', element: 'Fire' },
  2: { name: 'Taurus', symbol: '♉', element: 'Earth' },
  3: { name: 'Gemini', symbol: '♊', element: 'Air' },
  4: { name: 'Cancer', symbol: '♋', element: 'Water' },
  5: { name: 'Leo', symbol: '♌', element: 'Fire' },
  6: { name: 'Virgo', symbol: '♍', element: 'Earth' },
  7: { name: 'Libra', symbol: '♎', element: 'Air' },
  8: { name: 'Scorpio', symbol: '♏', element: 'Water' },
  9: { name: 'Sagittarius', symbol: '♐', element: 'Fire' },
  10: { name: 'Capricorn', symbol: '♑', element: 'Earth' },
  11: { name: 'Aquarius', symbol: '♒', element: 'Air' },
  12: { name: 'Pisces', symbol: '♓', element: 'Water' },
};

export const formatDegreeDMS = (decimalDeg) => {
  if (!Number.isFinite(Number(decimalDeg))) return '—';
  const abs = Math.abs(Number(decimalDeg));
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = Math.round((minFloat - min) * 60);
  const normalizedSec = sec === 60 ? 0 : sec;
  const normalizedMin = sec === 60 ? min + 1 : min;
  return `${deg}° ${String(normalizedMin).padStart(2, '0')}' ${String(normalizedSec).padStart(2, '0')}"`;
};

export const formatTimezoneOffset = (offset) => {
  const num = Number(offset);
  if (!Number.isFinite(num)) return 'UTC';
  const sign = num >= 0 ? '+' : '-';
  const abs = Math.abs(num);
  const hrs = Math.floor(abs);
  const mins = Math.round((abs - hrs) * 60);
  return `UTC${sign}${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};

const resolveSignInfo = (body) => {
  const rawSignNum = body.current_sign ?? body.sign;
  if (Number.isInteger(Number(rawSignNum)) && ZODIAC_SIGNS[Number(rawSignNum)]) {
    return {
      signNumber: Number(rawSignNum),
      ...ZODIAC_SIGNS[Number(rawSignNum)],
    };
  }

  if (body.signName) {
    const found = Object.entries(ZODIAC_SIGNS).find(
      ([, info]) => info.name.toLowerCase() === String(body.signName).toLowerCase()
    );
    if (found) {
      return { signNumber: Number(found[0]), ...found[1] };
    }
    return { signNumber: null, name: body.signName, symbol: '✦', element: '' };
  }

  return { signNumber: null, name: 'Unavailable', symbol: '✦', element: '' };
};

const parseRetrograde = (body) => {
  const raw = body.isRetro ?? body.isRetrograde ?? body.retrograde;
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'string') return raw.toLowerCase() === 'true';
  return false;
};

/**
 * Normalizes actual Free Astrology API /planets JSON into structured UI data.
 * Handles both array-wrapped output ([{ "0": {...}, ... }, { "Ascendant": {...} }])
 * and object output ({ "0": {...}, "1": {...}, ... }).
 * Never invents missing fields.
 */
export const parseAstrologyApiResponse = (apiResponse) => {
  if (!apiResponse || typeof apiResponse !== 'object') {
    return {
      ascendant: null,
      planets: [],
      ayanamshaValue: null,
      ayanamshaName: null,
      observationPoint: null,
    };
  }

  const inputConfig = apiResponse.input?.config || {};
  const output = apiResponse.output;

  let ayanamshaValue = null;
  let ayanamshaName = inputConfig.ayanamsha || null;
  let observationPoint = inputConfig.observation_point || null;
  const bodiesMap = new Map();

  const collectEntries = (obj) => {
    if (!obj || typeof obj !== 'object') return;

    Object.entries(obj).forEach(([key, val]) => {
      if (!val || typeof val !== 'object') return;

      const lowerKey = key.toLowerCase();
      const lowerValName = String(val.name || '').toLowerCase();

      if (lowerKey === 'debug') {
        if (val.ayanamsa || val.ayanamsha) {
          ayanamshaName = val.ayanamsa ?? val.ayanamsha;
        }
        if (val.observation_point) {
          observationPoint = val.observation_point;
        }
        return;
      }

      if (
        lowerKey === 'ayanamsa' ||
        lowerKey === 'ayanamsha' ||
        lowerValName === 'ayanamsa' ||
        lowerValName === 'ayanamsha'
      ) {
        const numericVal = val.value ?? val.degree ?? val.ayanamsa ?? val.ayanamsha;
        if (Number.isFinite(Number(numericVal))) {
          ayanamshaValue = Number(numericVal);
        }
        return;
      }

      if (val.ayanamsa !== undefined || val.ayanamsha !== undefined) {
        const numericVal = val.ayanamsa ?? val.ayanamsha;
        if (Number.isFinite(Number(numericVal))) {
          ayanamshaValue = Number(numericVal);
        }
        return;
      }

      const name = (val.name || (!/^\d+$/.test(key) ? key : '')).trim();
      if (!name) return;

      const fullDegree = val.fullDegree !== undefined ? Number(val.fullDegree) : null;
      const normDegree =
        val.normDegree !== undefined
          ? Number(val.normDegree)
          : val.egonDegree !== undefined
          ? Number(val.egonDegree)
          : fullDegree !== null
          ? Number((fullDegree % 30).toFixed(4))
          : null;

      const signInfo = resolveSignInfo(val);
      const existing = bodiesMap.get(name.toLowerCase()) || {};

      bodiesMap.set(name.toLowerCase(), {
        name,
        fullDegree: fullDegree ?? existing.fullDegree ?? null,
        normDegree: normDegree ?? existing.normDegree ?? null,
        signNumber: signInfo.signNumber ?? existing.signNumber ?? null,
        signName: signInfo.name !== 'Unavailable' ? signInfo.name : existing.signName || 'Unavailable',
        signSymbol: signInfo.symbol || existing.signSymbol || '✦',
        signElement: signInfo.element || existing.signElement || '',
        isRetrograde: parseRetrograde(val) || existing.isRetrograde || false,
        nakshatra: val.nakshatra || existing.nakshatra || null,
        nakshatraLord: val.nakshatraLord || existing.nakshatraLord || null,
        pada: val.pada ?? existing.pada ?? null,
        house: val.house_number ?? val.house ?? existing.house ?? null,
      });
    });
  };

  if (Array.isArray(output)) {
    output.forEach((entry) => collectEntries(entry));
  } else if (typeof output === 'object') {
    collectEntries(output);
  }

  const ascendant = bodiesMap.get('ascendant') || null;
  const planets = Array.from(bodiesMap.entries())
    .filter(([key]) => key !== 'ascendant')
    .map(([, planet]) => planet);

  return {
    ascendant,
    planets,
    ayanamshaValue,
    ayanamshaName,
    observationPoint,
  };
};
