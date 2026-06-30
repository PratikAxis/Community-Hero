import { AlertTriangle, Zap, TrendingUp, Info } from "lucide-react";

/**
 * PriorityScoreCard — displays a 0-100 priority score with circular ring,
 * color coding, and reasoning bullets.
 */
export function PriorityScoreCard({ score = 0, reasoning = [], severity, compact = false }) {
  const clamped = Math.min(100, Math.max(0, Math.round(score)));
  const circumference = 2 * Math.PI * 36; // r=36
  const dashOffset = circumference - (clamped / 100) * circumference;

  const { ring, bg, text, label, icon: Icon } = getScoreTheme(clamped);

  if (compact) {
    return (
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${bg} ${text} font-bold text-sm`}>
        <Icon size={14} />
        <span>{clamped}</span>
        <span className="font-normal opacity-80">{label}</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-border p-5 shadow-sm">
      <div className="flex items-center gap-4">
        {/* Circular Ring */}
        <div className="relative flex-shrink-0">
          <svg width="88" height="88" viewBox="0 0 88 88">
            <circle cx="44" cy="44" r="36" fill="none" stroke="#f1f5f9" strokeWidth="8" />
            <circle
              cx="44" cy="44" r="36"
              fill="none"
              stroke={ring}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 44 44)"
              style={{ transition: "stroke-dashoffset 0.8s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-xl font-black ${text}`}>{clamped}</span>
            <span className="text-[9px] text-gray-400 uppercase tracking-wider">/ 100</span>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className={`flex items-center gap-1.5 mb-1`}>
            <Icon size={16} className={text} />
            <span className={`font-bold text-base ${text}`}>{label} Priority</span>
          </div>
          {reasoning.length > 0 && (
            <ul className="space-y-1 mt-2">
              {reasoning.slice(0, 3).map((r, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-textSecondary">
                  <span className="mt-0.5 text-gray-300">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function getScoreTheme(score) {
  if (score >= 75) return {
    ring: "#DC2626",
    bg: "bg-red-100",
    text: "text-red-700",
    label: "Critical",
    icon: AlertTriangle
  };
  if (score >= 50) return {
    ring: "#D97706",
    bg: "bg-orange-100",
    text: "text-orange-700",
    label: "High",
    icon: Zap
  };
  if (score >= 25) return {
    ring: "#2563EB",
    bg: "bg-blue-100",
    text: "text-blue-700",
    label: "Medium",
    icon: TrendingUp
  };
  return {
    ring: "#16A34A",
    bg: "bg-green-100",
    text: "text-green-700",
    label: "Low",
    icon: Info
  };
}
