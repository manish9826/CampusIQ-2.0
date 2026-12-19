import React from 'react';

export function HeroSceneFallback() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-emerald/15 blur-3xl animate-pulse-glow" />
      <div className="relative w-56 h-56 sm:w-72 sm:h-72 rounded-full border border-emerald/40 bg-[radial-gradient(circle_at_35%_30%,rgba(0,200,151,0.45),rgba(18,59,44,0.85)_55%,rgba(9,13,11,0.95)_100%)] shadow-emerald animate-float-slow">
        <div className="absolute inset-4 rounded-full border border-dashed border-gold/40" />
        <div className="absolute inset-10 rounded-full border border-emerald-mint/30" />
        <div className="absolute -inset-6 rounded-full border border-gold/20 rotate-12" />
      </div>
    </div>
  );
}
