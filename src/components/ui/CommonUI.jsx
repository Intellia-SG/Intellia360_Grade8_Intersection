import React from 'react';

export function HintPanel({ hint, visible }) {
  if (!visible || !hint) return null;
  return (
    <div className="p-2.5 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-xs sm:text-sm font-bold w-full text-center fade-in-up">
      💡 {hint}
    </div>
  );
}

export function FeedbackBanner({ feedback }) {
  if (!feedback) return null;
  return (
    <div
      className={`p-2.5 rounded-xl text-xs sm:text-sm font-900 w-full text-center shadow-xl ${
        feedback.success
          ? 'bg-emerald-950/90 text-emerald-300 border-2 border-emerald-400/60'
          : 'bg-rose-950/90 text-rose-300 border-2 border-rose-400/60'
      }`}
    >
      {feedback.text}
    </div>
  );
}

export function FeedbackPopup({ popupState, onContinue }) {
  if (!popupState) return null;
  const isCorrect = popupState.type === 'correct';
  return (
    <div
      onClick={onContinue}
      className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 fade-in-up cursor-pointer"
    >
      <div
        className={`w-88 sm:w-[440px] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center border-4 border-white/20 scale-105 transition-all duration-300 ${
          isCorrect
            ? 'bg-gradient-to-b from-emerald-500 via-green-600 to-emerald-700 text-white shadow-[0_0_50px_rgba(52,211,153,0.7)]'
            : 'bg-gradient-to-b from-rose-500 via-red-600 to-rose-700 text-white shadow-[0_0_50px_rgba(244,63,94,0.7)]'
        }`}
      >
        <span className="text-6xl sm:text-7xl mb-2.5 drop-shadow-lg animate-bounce">
          {isCorrect ? '🎉' : '🥺'}
        </span>
        <h3 className="font-display font-900 text-3xl sm:text-4xl text-white mb-2 leading-tight">
          {popupState.title}
        </h3>
        <p className="font-extrabold text-sm sm:text-base text-slate-100 leading-relaxed max-w-sm">
          {popupState.text}
        </p>
        <span className="mt-3 text-xs font-bold text-white/80 tracking-wide">
          Tap anywhere to continue →
        </span>
      </div>
    </div>
  );
}

export function StatCard({ icon, value, label }) {
  return (
    <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 sm:p-4 flex flex-col items-center text-center shadow-lg">
      <span className="text-2xl mb-0.5">{icon}</span>
      <span className="font-display font-900 text-2xl sm:text-3xl text-amber-400">{value}</span>
      <span className="text-xs sm:text-sm font-900 text-slate-200">{label}</span>
    </div>
  );
}
