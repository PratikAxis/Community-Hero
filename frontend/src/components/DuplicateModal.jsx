import { MapPin, Users, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import { Modal } from "./ui/Modal";
import { formatDistanceToNow } from "date-fns";

/**
 * DuplicateModal — shown when nearby similar issues are found before submission.
 * Gives user the choice to support existing or file a new report.
 */
export function DuplicateModal({ isOpen, onClose, duplicates = [], onSupport, onReportAnyway, supporting }) {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Similar Issue Detected Nearby"
      className="max-w-[600px]"
    >
      <div className="space-y-5">
        {/* Warning Banner */}
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800 text-sm">
              {duplicates.length === 1 ? "1 similar issue" : `${duplicates.length} similar issues`} found within 300m of your location
            </p>
            <p className="text-amber-700 text-xs mt-0.5">
              Supporting an existing report helps it get resolved faster by boosting its priority score.
            </p>
          </div>
        </div>

        {/* Duplicate Cards */}
        <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
          {duplicates.map((issue) => (
            <DuplicateCard
              key={issue.id}
              issue={issue}
              onSupport={() => onSupport(issue.id)}
              supporting={supporting === issue.id}
            />
          ))}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-border pt-4 flex flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            className="flex-1 text-sm"
            onClick={onReportAnyway}
          >
            No, file a new report
          </Button>
          <p className="text-center text-xs text-textSecondary self-center hidden sm:block">or</p>
          <p className="text-xs text-textSecondary text-center sm:hidden">— or select a card above to support —</p>
        </div>
      </div>
    </Modal>
  );
}

function DuplicateCard({ issue, onSupport, supporting }) {
  const similarityColor =
    issue.similarity >= 80 ? "text-red-600 bg-red-50 border-red-100" :
    issue.similarity >= 60 ? "text-orange-600 bg-orange-50 border-orange-100" :
    "text-blue-600 bg-blue-50 border-blue-100";

  return (
    <div className="border border-border rounded-xl p-4 bg-white hover:border-accent transition-colors shadow-sm">
      <div className="flex gap-4">
        {/* Similarity Badge */}
        <div className={`flex-shrink-0 flex flex-col items-center justify-center w-16 h-16 rounded-xl border font-bold text-lg ${similarityColor}`}>
          <span>{issue.similarity}%</span>
          <span className="text-[9px] font-normal uppercase tracking-wider">match</span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold text-sm text-textPrimary line-clamp-2">{issue.title}</h3>
            <Badge variant={issue.status} className="flex-shrink-0 text-[10px]">{issue.status}</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-textSecondary mt-1">
            <span className="flex items-center gap-1">
              <MapPin size={11} />
              {issue.distance_m < 1000 ? `${issue.distance_m}m away` : `${(issue.distance_m / 1000).toFixed(1)}km away`}
            </span>
            <span className="flex items-center gap-1">
              <Users size={11} />
              {issue.report_count} {issue.report_count === 1 ? "report" : "reports"}
            </span>
            {issue.created_at && (
              <span>
                {formatDistanceToNow(new Date(issue.created_at))} ago
              </span>
            )}
          </div>

          {issue.ticket_id && (
            <p className="text-[10px] text-accent font-mono mt-1">{issue.ticket_id}</p>
          )}
        </div>
      </div>

      {/* Support Button */}
      <div className="mt-3 pt-3 border-t border-border">
        <Button
          className="w-full h-9 text-sm gap-2"
          onClick={onSupport}
          disabled={supporting}
        >
          {supporting ? (
            <><Loader2 size={14} className="animate-spin" /> Supporting...</>
          ) : (
            <><Users size={14} /> Support This Report</>
          )}
        </Button>
      </div>
    </div>
  );
}
