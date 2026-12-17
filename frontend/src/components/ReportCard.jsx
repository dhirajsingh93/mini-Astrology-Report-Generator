import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, ArrowUpRight, Trash2 } from 'lucide-react';
import { parseAstrologyApiResponse } from '../utils/astrologyParser';

export default function ReportCard({ report, onDelete, deleting = false }) {
  const parsed = parseAstrologyApiResponse(report.apiResponse);
  const createdDate = new Date(report.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="cosmic-glass-subtle rounded-2xl p-5 hover:border-[#D8B46A]/35 transition-all duration-200 flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-display text-2xl font-semibold text-slate-100 leading-tight">
              {report.fullName}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Generated {createdDate}</p>
          </div>

          {parsed.ascendant && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D8B46A]/30 bg-[#D8B46A]/10 px-2.5 py-1 text-[11px] font-medium text-[#EAD19A] shrink-0">
              <span>{parsed.ascendant.signSymbol}</span>
              <span>{parsed.ascendant.signName} Asc</span>
            </span>
          )}
        </div>

        <div className="space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#D8B46A] shrink-0" />
            <span>{report.dateOfBirth}</span>
            <span className="text-slate-600">•</span>
            <Clock className="w-3.5 h-3.5 text-[#D8B46A] shrink-0" />
            <span>{report.timeOfBirth}</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" />
            <span className="line-clamp-1 text-slate-400">{report.placeOfBirth}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
        <Link
          to={`/report/${report._id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D8B46A] hover:text-[#EAD19A] transition-colors"
        >
          <span>View Full Report</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>

        {onDelete && (
          <button
            type="button"
            disabled={deleting}
            onClick={() => onDelete(report._id)}
            aria-label={`Delete report for ${report.fullName}`}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-40"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
