import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Compass,
  Globe2,
  MapPin,
  Printer,
  RotateCcw,
  Sparkles,
  Code2,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import PlanetCard from '../components/PlanetCard';
import { getReportById } from '../services/astrologyService';
import {
  formatDegreeDMS,
  formatTimezoneOffset,
  parseAstrologyApiResponse,
} from '../utils/astrologyParser';

export default function Report() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRawJson, setShowRawJson] = useState(false);

  useEffect(() => {
    let active = true;
    const loadReport = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getReportById(id);
        if (active) setReport(data);
      } catch (err) {
        if (active) {
          setError(err.friendlyMessage || 'Could not retrieve this astrology report.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadReport();
    return () => {
      active = false;
    };
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <Sidebar>
        <LoadingSpinner label="Retrieving planetary calculations..." />
      </Sidebar>
    );
  }

  if (error || !report) {
    return (
      <Sidebar>
        <div className="max-w-xl mx-auto space-y-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#D8B46A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
          <ErrorMessage message={error || 'Astrology report not found.'} />
        </div>
      </Sidebar>
    );
  }

  const parsed = parseAstrologyApiResponse(report.apiResponse);
  const retrogradeCount = parsed.planets.filter((p) => p.isRetrograde).length;
  const generatedTimestamp = new Date(report.createdAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <Sidebar>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="space-y-8"
      >
        {/* Top Action Bar */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-[#D8B46A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowRawJson((prev) => !prev)}
              className="cosmic-btn-secondary py-2 px-4 text-xs"
            >
              <Code2 className="w-4 h-4 text-violet-400" />
              <span>{showRawJson ? 'Hide Raw API JSON' : 'Inspect Raw API JSON'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="cosmic-btn-primary py-2 px-4 text-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        {/* Report Header & Birth Information */}
        <section className="print-card cosmic-glass rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 pb-6 border-b border-white/[0.08]">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B46A] print-text-muted">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AstroVerse Planetary Dossier</span>
              </div>
              <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-slate-50 print-text-dark">
                {report.fullName}
              </h1>
              <p className="mt-1.5 text-xs text-slate-400 print-text-muted">
                Generated on {generatedTimestamp} • Source: Free Astrology API (`/planets`)
              </p>
            </div>

            {parsed.ascendant && (
              <div className="print-card rounded-2xl border border-[#D8B46A]/35 bg-[#D8B46A]/10 px-5 py-4 shrink-0">
                <p className="text-[11px] uppercase tracking-widest text-[#EAD19A] print-text-muted">
                  Ascendant (Lagna)
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-2xl">{parsed.ascendant.signSymbol}</span>
                  <span className="font-display text-2xl font-semibold text-slate-50 print-text-dark">
                    {parsed.ascendant.signName}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-xs text-slate-300 print-text-muted">
                  {formatDegreeDMS(parsed.ascendant.normDegree)}
                </p>
              </div>
            )}
          </div>

          {/* Birth Metadata Grid */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 print-text-muted">
                <Calendar className="w-3.5 h-3.5 text-[#D8B46A]" />
                <span>Date & Time</span>
              </div>
              <p className="font-medium text-slate-100 print-text-dark">
                {report.dateOfBirth} at {report.timeOfBirth}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 print-text-muted">
                <MapPin className="w-3.5 h-3.5 text-[#D8B46A]" />
                <span>Birth Location</span>
              </div>
              <p className="font-medium text-slate-100 print-text-dark line-clamp-2">
                {report.placeOfBirth}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 print-text-muted">
                <Globe2 className="w-3.5 h-3.5 text-[#D8B46A]" />
                <span>Coordinates & Timezone</span>
              </div>
              <p className="font-mono text-xs text-slate-200 print-text-dark">
                {report.latitude}°, {report.longitude}°
              </p>
              <p className="text-xs text-slate-400 print-text-muted">
                {formatTimezoneOffset(report.timezone)}
                {report.timezoneName ? ` (${report.timezoneName})` : ''}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 print-text-muted">
                <Compass className="w-3.5 h-3.5 text-[#D8B46A]" />
                <span>Ayanamsha & Frame</span>
              </div>
              <p className="font-medium text-slate-100 print-text-dark capitalize">
                {parsed.ayanamshaName || report.ayanamsha || 'Lahiri'} (
                {parsed.observationPoint || report.observationPoint || 'Topocentric'})
              </p>
              {parsed.ayanamshaValue !== null && (
                <p className="font-mono text-xs text-slate-400 print-text-muted">
                  Ayanamsha: {Number(parsed.ayanamshaValue).toFixed(4)}°
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Raw JSON Inspector (toggleable) */}
        {showRawJson && (
          <section className="no-print cosmic-glass-subtle rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Raw Free Astrology API Response
              </h2>
              <span className="text-[11px] text-slate-400">Stored directly in MongoDB</span>
            </div>
            <pre className="max-h-80 overflow-auto rounded-xl bg-[#050711] p-4 text-xs font-mono text-emerald-300 border border-white/[0.06]">
              {JSON.stringify(report.apiResponse, null, 2)}
            </pre>
          </section>
        )}

        {/* Quick Astronomical Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="print-card cosmic-glass-subtle rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 print-text-muted">Tracked Bodies</p>
              <p className="font-display text-2xl font-semibold text-slate-100 print-text-dark mt-0.5">
                {parsed.planets.length + (parsed.ascendant ? 1 : 0)}
              </p>
            </div>
            <Sparkles className="w-5 h-5 text-[#D8B46A]" />
          </div>

          <div className="print-card cosmic-glass-subtle rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 print-text-muted">Retrograde Planets</p>
              <p className="font-display text-2xl font-semibold text-slate-100 print-text-dark mt-0.5">
                {retrogradeCount}
              </p>
            </div>
            <RotateCcw className="w-5 h-5 text-amber-400" />
          </div>

          <div className="print-card cosmic-glass-subtle rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 print-text-muted">Reference System</p>
              <p className="font-display text-2xl font-semibold text-slate-100 print-text-dark mt-0.5 capitalize">
                {parsed.ayanamshaName || report.ayanamsha || 'Lahiri'}
              </p>
            </div>
            <Clock className="w-5 h-5 text-violet-400" />
          </div>
        </div>

        {/* Ascendant + Planetary Cards Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-100 print-text-dark">
              Planetary Positions & Degrees
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {parsed.ascendant && <PlanetCard planet={parsed.ascendant} index={0} />}
            {parsed.planets.map((planet, idx) => (
              <PlanetCard key={planet.name} planet={planet} index={idx + 1} />
            ))}
          </div>
        </section>

        {/* Structured Ephemeris Summary Table */}
        <section className="print-card cosmic-glass rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.08]">
            <h2 className="font-display text-2xl font-semibold text-slate-100 print-text-dark">
              Structured Ephemeris Table
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs uppercase tracking-wider text-slate-400 print-text-muted bg-white/[0.02]">
                  <th className="py-3.5 px-6">Celestial Body</th>
                  <th className="py-3.5 px-4">Zodiac Sign</th>
                  <th className="py-3.5 px-4">Degree in Sign</th>
                  <th className="py-3.5 px-4">Full Longitude</th>
                  <th className="py-3.5 px-6">Motion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {[...(parsed.ascendant ? [parsed.ascendant] : []), ...parsed.planets].map(
                  (body) => (
                    <tr key={body.name} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-6 font-medium text-slate-100 print-text-dark">
                        {body.name}
                      </td>
                      <td className="py-3 px-4 text-slate-200 print-text-dark">
                        <span className="mr-1.5">{body.signSymbol}</span>
                        {body.signName}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#EAD19A] print-text-dark">
                        {formatDegreeDMS(body.normDegree)}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-300 print-text-muted">
                        {body.fullDegree !== null
                          ? `${Number(body.fullDegree).toFixed(4)}°`
                          : '—'}
                      </td>
                      <td className="py-3 px-6 text-xs">
                        {body.name.toLowerCase() === 'ascendant' ? (
                          <span className="text-slate-400 print-text-muted">Reference Point</span>
                        ) : body.isRetrograde ? (
                          <span className="text-amber-300 print-text-dark font-medium">
                            Retrograde (R)
                          </span>
                        ) : (
                          <span className="text-emerald-300 print-text-muted">Direct</span>
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>
      </motion.div>
    </Sidebar>
  );
}
