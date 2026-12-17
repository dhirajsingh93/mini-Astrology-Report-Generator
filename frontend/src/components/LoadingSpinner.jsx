import { Loader2, Sparkles } from 'lucide-react';

export default function LoadingSpinner({ label = 'Aligning celestial coordinates...', fullScreen = false }) {
  if (fullScreen) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#080B18] text-slate-200 gap-4 px-4">
        <div className="relative flex items-center justify-center">
          <div className="h-14 w-14 rounded-full border border-[#D8B46A]/30 animate-ping absolute" />
          <div className="h-14 w-14 rounded-full bg-[#0E1328] border border-[#D8B46A]/40 flex items-center justify-center shadow-goldGlow">
            <Sparkles className="w-6 h-6 text-[#D8B46A] animate-pulse" />
          </div>
        </div>
        <p className="text-sm text-slate-400 tracking-wide">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-3 py-8 text-slate-300">
      <Loader2 className="w-5 h-5 text-[#D8B46A] animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
