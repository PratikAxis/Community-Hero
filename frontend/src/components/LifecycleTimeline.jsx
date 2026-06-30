import { CheckCircle2, Circle, Clock, UserCheck, Wrench, Star } from "lucide-react";

const LIFECYCLE_STAGES = [
  { key: "Submitted",   label: "Submitted",   icon: Circle,       desc: "Issue received and logged" },
  { key: "Verified",    label: "Verified",    icon: UserCheck,    desc: "Issue confirmed by authority" },
  { key: "Assigned",    label: "Assigned",    icon: Clock,        desc: "Assigned to department" },
  { key: "In Progress", label: "In Progress", icon: Wrench,       desc: "Work underway" },
  { key: "Resolved",    label: "Resolved",    icon: Star,         desc: "Issue resolved" },
];

// Map old status names to new lifecycle stages
const STATUS_MAP = {
  "Open": "Submitted",
  "Acknowledged": "Verified",
  "In Progress": "In Progress",
  "Resolved": "Resolved",
};

function normalizeStatus(status) {
  return STATUS_MAP[status] || status;
}

export function LifecycleTimeline({ currentStatus, updates = [], compact = false }) {
  const normalized = normalizeStatus(currentStatus);
  const currentIdx = LIFECYCLE_STAGES.findIndex((s) => s.key === normalized);

  // Build a map: stage key → update entry (latest for that stage)
  const stageUpdates = {};
  updates.forEach((u) => {
    const stageName = normalizeStatus(u.new_status);
    stageUpdates[stageName] = u;
  });

  if (compact) {
    return (
      <div className="flex items-center gap-1 overflow-x-auto py-1">
        {LIFECYCLE_STAGES.map((stage, idx) => {
          const done = idx < currentIdx;
          const active = idx === currentIdx;
          return (
            <div key={stage.key} className="flex items-center gap-1 flex-shrink-0">
              <div className={`flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold
                ${done ? "bg-accent text-white" : active ? "bg-blue-100 text-accent border-2 border-accent" : "bg-gray-100 text-gray-400"}`}>
                {done ? <CheckCircle2 size={12} /> : idx + 1}
              </div>
              {idx < LIFECYCLE_STAGES.length - 1 && (
                <div className={`h-0.5 w-4 ${done ? "bg-accent" : "bg-gray-200"}`} />
              )}
            </div>
          );
        })}
        <span className="ml-2 text-xs font-medium text-textSecondary">{normalized}</span>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-accent via-border to-transparent" />

      <div className="space-y-6">
        {LIFECYCLE_STAGES.map((stage, idx) => {
          const done = idx < currentIdx;
          const active = idx === currentIdx;
          const future = idx > currentIdx;
          const update = stageUpdates[stage.key];
          const Icon = stage.icon;

          return (
            <div key={stage.key} className="relative flex gap-4">
              {/* Icon node */}
              <div className={`relative z-10 flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full border-2 shadow-sm transition-all
                ${done
                  ? "bg-accent border-accent text-white"
                  : active
                  ? "bg-blue-50 border-accent text-accent animate-pulse"
                  : "bg-white border-gray-200 text-gray-300"}`}>
                {done ? <CheckCircle2 size={18} /> : <Icon size={18} />}
              </div>

              {/* Content */}
              <div className={`flex-1 pb-2 ${future ? "opacity-40" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className={`font-semibold text-sm ${active ? "text-accent" : done ? "text-textPrimary" : "text-textSecondary"}`}>
                      {stage.label}
                    </p>
                    <p className="text-xs text-textSecondary mt-0.5">{stage.desc}</p>
                  </div>
                  {update?.created_at && (
                    <time className="text-xs text-textSecondary flex-shrink-0 mt-0.5">
                      {new Date(update.created_at).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric"
                      })}
                    </time>
                  )}
                </div>

                {update?.note && update.note !== "Issue submitted by citizen." && (
                  <div className="mt-2 bg-gray-50 rounded-lg p-2.5 border border-border text-xs text-textSecondary">
                    {update.note}
                  </div>
                )}
                {update?.department && (
                  <p className="text-xs text-accent font-medium mt-1.5">
                    🏛 {update.department}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
