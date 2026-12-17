import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { formatDegreeDMS } from '../utils/astrologyParser';

const PLANET_SYMBOLS = {
  Ascendant: 'ASC',
  Sun: '☉',
  Moon: '☽',
  Mars: '♂',
  Mercury: '☿',
  Jupiter: '♃',
  Venus: '♀',
  Saturn: '♄',
  Rahu: '☊',
  Ketu: '☋',
  Uranus: '♅',
  Neptune: '♆',
  Pluto: '♇',
};

export default function PlanetCard({ planet, index = 0 }) {
  const symbol = PLANET_SYMBOLS[planet.name] || '✦';
  const isAscendant = planet.name.toLowerCase() === 'ascendant';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.35) }}
      className={`print-card rounded-2xl p-5 transition-all duration-200 ${
        isAscendant
          ? 'cosmic-glass border-[#D8B46A]/40 bg-gradient-to-br from-[#D8B46A]/10 via-[#0E1328]/80 to-violet-950/30'
          : 'cosmic-glass-subtle hover:border-[#D8B46A]/35 hover:-translate-y-0.5'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`h-11 w-11 rounded-xl flex items-center justify-center text-base font-semibold border ${
              isAscendant
                ? 'bg-[#D8B46A]/20 border-[#D8B46A]/40 text-[#EAD19A]'
                : 'bg-violet-500/15 border-violet-400/25 text-[#D8B46A]'
            }`}
          >
            {symbol}
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold text-slate-100 print-text-dark leading-tight">
              {planet.name}
            </h3>
            <p className="text-xs text-slate-400 print-text-muted">
              {planet.signElement ? `${planet.signElement} Sign` : 'Celestial Position'}
            </p>
          </div>
        </div>

        {planet.isRetrograde && (
          <span className="print-badge inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
            <RotateCcw className="w-3 h-3" />
            Retrograde
          </span>
        )}
      </div>

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between py-1.5 border-b border-white/[0.06]">
          <span className="text-slate-400 print-text-muted text-xs">Zodiac Sign</span>
          <span className="font-medium text-slate-100 print-text-dark flex items-center gap-1.5">
            <span>{planet.signSymbol}</span>
            <span>{planet.signName}</span>
          </span>
        </div>

        <div className="flex items-center justify-between py-1.5 border-b border-white/[0.06]">
          <span className="text-slate-400 print-text-muted text-xs">Sign Degree</span>
          <span className="font-mono text-xs text-[#EAD19A] print-text-dark">
            {formatDegreeDMS(planet.normDegree)}
          </span>
        </div>

        <div className="flex items-center justify-between py-1.5">
          <span className="text-slate-400 print-text-muted text-xs">Full Longitude</span>
          <span className="font-mono text-xs text-slate-300 print-text-muted">
            {planet.fullDegree !== null ? `${Number(planet.fullDegree).toFixed(4)}°` : '—'}
          </span>
        </div>

        {planet.house && (
          <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.06]">
            <span className="text-slate-400 print-text-muted text-xs">House</span>
            <span className="text-xs font-medium text-slate-200 print-text-dark">
              House {planet.house}
            </span>
          </div>
        )}

        {planet.nakshatra && (
          <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.06]">
            <span className="text-slate-400 print-text-muted text-xs">Nakshatra</span>
            <span className="text-xs text-slate-200 print-text-dark">
              {planet.nakshatra}
              {planet.pada ? ` (Pada ${planet.pada})` : ''}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
