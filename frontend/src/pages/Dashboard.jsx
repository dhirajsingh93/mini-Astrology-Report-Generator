import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  PlusCircle,
  FileText,
  Sparkles,
  ArrowRight,
  Calendar,
  Compass,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import ReportCard from '../components/ReportCard';
import { useAuth } from '../hooks/useAuth';
import { deleteReportById, getUserReports } from '../services/astrologyService';
import { parseAstrologyApiResponse } from '../utils/astrologyParser';

export default function Dashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await getUserReports();
      setReports(list);
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to load your astrology reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    setError('');
    try {
      await deleteReportById(id);
      setReports((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError(err.friendlyMessage || 'Could not delete the report.');
    } finally {
      setDeletingId(null);
    }
  };

  const latestReport = reports[0] || null;
  const latestParsed = latestReport ? parseAstrologyApiResponse(latestReport.apiResponse) : null;

  return (
    <Sidebar>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-8"
      >
        {/* Top Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B46A]">
              Cosmic Workspace
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-slate-100">
              Welcome back, {user?.name?.split(' ')[0] || 'Explorer'}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage your birth chart archive or compute a new celestial report.
            </p>
          </div>

          <Link to="/birth-details" className="cosmic-btn-primary shrink-0">
            <PlusCircle className="w-4 h-4" />
            <span>Generate New Report</span>
          </Link>
        </div>

        <ErrorMessage message={error} onDismiss={() => setError('')} />

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Total Reports */}
          <div className="cosmic-glass rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Total Generated Reports</span>
              <div className="h-9 w-9 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center">
                <FileText className="w-4 h-4 text-[#D8B46A]" />
              </div>
            </div>
            <div className="mt-4">
              <p className="font-display text-4xl font-semibold text-slate-100">
                {loading ? '—' : reports.length}
              </p>
              <p className="text-xs text-slate-400 mt-1">Stored securely in your private vault</p>
            </div>
          </div>

          {/* Latest Report */}
          <div className="cosmic-glass rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Latest Report</span>
              <div className="h-9 w-9 rounded-xl bg-[#D8B46A]/15 border border-[#D8B46A]/30 flex items-center justify-center">
                <Compass className="w-4 h-4 text-[#D8B46A]" />
              </div>
            </div>
            {latestReport ? (
              <div className="mt-4">
                <p className="font-display text-2xl font-semibold text-slate-100 truncate">
                  {latestReport.fullName}
                </p>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#D8B46A]" />
                    {latestReport.dateOfBirth}
                  </span>
                  {latestParsed?.ascendant && (
                    <span className="text-[#EAD19A]">
                      {latestParsed.ascendant.signSymbol} {latestParsed.ascendant.signName}
                    </span>
                  )}
                </div>
                <Link
                  to={`/report/${latestReport._id}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#D8B46A] hover:text-[#EAD19A]"
                >
                  <span>Open Report</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="mt-4">
                <p className="text-sm text-slate-300">No charts yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Your most recent birth chart will appear here.
                </p>
              </div>
            )}
          </div>

          {/* Quick Action */}
          <div className="cosmic-glass rounded-2xl p-6 bg-gradient-to-br from-[#D8B46A]/10 via-[#0E1328]/80 to-violet-900/25 border-[#D8B46A]/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#EAD19A]">
                <Sparkles className="w-4 h-4" />
                <span>Quick Action</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold text-slate-100">
                New Birth Chart
              </h2>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Resolve global coordinates and compute live planetary longitudes.
              </p>
            </div>
            <Link to="/birth-details" className="mt-4 cosmic-btn-primary w-full justify-center py-2.5 text-xs">
              <span>Launch Generator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Recent Reports List */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-semibold text-slate-100">
              Your Recent Reports
            </h2>
            {reports.length > 0 && (
              <span className="text-xs text-slate-400">
                Showing {reports.length} {reports.length === 1 ? 'report' : 'reports'}
              </span>
            )}
          </div>

          {loading ? (
            <LoadingSpinner label="Loading your saved astrology reports..." />
          ) : reports.length === 0 ? (
            <div className="cosmic-glass rounded-2xl p-10 text-center max-w-xl mx-auto">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-[#D8B46A]/15 border border-[#D8B46A]/30 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-[#D8B46A]" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-slate-100">
                Your Cosmic Archive is Empty
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Generate your first personalized birth chart report using exact birth time,
                global coordinates, and live Free Astrology API calculations.
              </p>
              <Link to="/birth-details" className="mt-6 cosmic-btn-primary">
                <PlusCircle className="w-4 h-4" />
                <span>Generate First Report</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {reports.map((report) => (
                <ReportCard
                  key={report._id}
                  report={report}
                  onDelete={handleDelete}
                  deleting={deletingId === report._id}
                />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </Sidebar>
  );
}
