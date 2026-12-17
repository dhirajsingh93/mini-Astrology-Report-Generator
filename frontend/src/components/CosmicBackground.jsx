import { useMemo } from 'react';

export default function CosmicBackground() {
  const stars = useMemo(
    () =>
      Array.from({ length: 42 }, (_, idx) => ({
        id: idx,
        top: `${((idx * 37) % 97) + 1}%`,
        left: `${((idx * 53) % 97) + 1}%`,
        size: idx % 5 === 0 ? 2.5 : idx % 2 === 0 ? 1.75 : 1.25,
        opacity: idx % 3 === 0 ? 0.55 : 0.28,
        delay: `${(idx % 7) * 0.8}s`,
        duration: `${4 + (idx % 4) * 1.5}s`,
      })),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Subtle cosmic radial gradients */}
      <div className="absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full bg-violet-700/15 blur-[130px]" />
      <div className="absolute top-1/3 -right-40 h-[480px] w-[480px] rounded-full bg-indigo-600/12 blur-[140px]" />
      <div className="absolute -bottom-48 left-1/3 h-[420px] w-[420px] rounded-full bg-[#D8B46A]/[0.07] blur-[140px]" />

      {/* Subtle stars */}
      {stars.map((star) => (
        <span
          key={star.id}
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
            animation: `pulse ${star.duration} ease-in-out ${star.delay} infinite`,
          }}
          className="absolute rounded-full bg-amber-100/90"
        />
      ))}
    </div>
  );
}
