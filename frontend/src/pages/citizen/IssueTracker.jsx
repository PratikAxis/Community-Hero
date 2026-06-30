import { useState, useEffect } from "react";
import { issues } from "../../lib/api";
import { LifecycleTimeline } from "../../components/LifecycleTimeline";
import { PriorityScoreCard } from "../../components/PriorityScoreCard";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Search, Ticket, MapPin, Clock, ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";

export function IssueTracker() {
  const [ticketInput, setTicketInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [issueData, setIssueData] = useState(null);
  const navigate = useNavigate();
  const { ticketId } = useParams();

  // Auto-search if ticket ID is in the URL
  useEffect(() => {
    if (ticketId) {
      setTicketInput(ticketId.toUpperCase());
      doSearch(ticketId.toUpperCase());
    }
  }, [ticketId]);

  const doSearch = async (id) => {
    const trimmed = (id || ticketInput).trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setIssueData(null);
    try {
      const res = await issues.getByTicket(trimmed);
      setIssueData(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError(`No issue found with ticket ID "${trimmed}". Please check the ID and try again.`);
      } else {
        setError("Unable to fetch issue details. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    doSearch(ticketInput);
  };

  const issue = issueData?.issue;
  const updates = issueData?.updates || [];

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-surface border-b border-border p-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/feed")} className="p-2">
            <ArrowLeft size={18} />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-textPrimary">Track Your Issue</h1>
            <p className="text-xs text-textSecondary">Enter your ticket ID to see live status</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-6">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Ticket size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-textSecondary" />
              <input
                className="w-full h-12 pl-10 pr-4 border border-border rounded-xl text-sm font-mono font-medium
                           focus:outline-none focus:ring-2 focus:ring-accent bg-surface shadow-sm placeholder:font-sans placeholder:font-normal"
                placeholder="e.g. CH-2026-0001"
                value={ticketInput}
                onChange={(e) => setTicketInput(e.target.value.toUpperCase())}
                autoFocus
              />
            </div>
            <Button type="submit" className="h-12 px-6 gap-2" disabled={!ticketInput.trim() || loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
              Track
            </Button>
          </div>
        </form>

        {/* Error State */}
        {error && !loading && (
          <Card className="p-4 flex items-start gap-3 border-red-100 bg-red-50">
            <AlertCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </Card>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center gap-4 py-12">
            <Loader2 size={32} className="animate-spin text-accent" />
            <p className="text-sm text-textSecondary">Looking up your ticket...</p>
          </div>
        )}

        {/* Issue Result */}
        {issue && !loading && (
          <div className="space-y-5">
            {/* Issue Header Card */}
            <Card className="p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-accent bg-blue-50 px-2 py-0.5 rounded">
                      {issue.ticket_id}
                    </span>
                    <Badge variant={issue.status}>{issue.status}</Badge>
                  </div>
                  <h2 className="text-lg font-bold text-textPrimary">{issue.title}</h2>
                </div>
                {issue.status === "Resolved" && (
                  <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1.5 rounded-full text-sm font-semibold">
                    <CheckCircle2 size={16} />
                    Resolved
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 text-sm text-textSecondary">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} />{issue.location_label || "Location not specified"}
                </span>
                {issue.created_at && (
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} />Submitted {formatDistanceToNow(new Date(issue.created_at))} ago
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant={issue.severity}>{issue.category}</Badge>
                <span className="text-xs text-textSecondary bg-gray-50 border border-border px-2.5 py-0.5 rounded-full">
                  🏛 {issue.assigned_department || issue.department}
                </span>
                <span className="text-xs text-textSecondary bg-gray-50 border border-border px-2.5 py-0.5 rounded-full">
                  👥 {issue.report_count} {issue.report_count === 1 ? "report" : "reports"}
                </span>
              </div>

              {/* Professional Description */}
              {issue.professional_description && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4">
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">Complaint Description</p>
                  <p className="text-sm text-blue-900 leading-relaxed">{issue.professional_description}</p>
                </div>
              )}
            </Card>

            {/* Priority Score */}
            <PriorityScoreCard
              score={issue.priority_score}
              reasoning={issue.score_reasoning || []}
              severity={issue.severity}
            />

            {/* Resolution Evidence */}
            {issue.status === "Resolved" && (issue.resolution_notes || issue.completion_photo_path) && (
              <Card className="p-5 border-green-100 bg-green-50 space-y-3">
                <h3 className="font-semibold text-green-800 flex items-center gap-2">
                  <CheckCircle2 size={16} /> Resolution Evidence
                </h3>
                {issue.resolution_notes && (
                  <p className="text-sm text-green-900">{issue.resolution_notes}</p>
                )}
                {issue.completion_photo_path && (
                  <img
                    src={`data:image/jpeg;base64,${issue.completion_photo_path}`}
                    alt="Completion evidence"
                    className="w-full max-h-48 object-cover rounded-xl border border-green-200"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                )}
              </Card>
            )}

            {/* Timeline */}
            <Card className="p-5">
              <h3 className="font-bold mb-5">Issue Lifecycle</h3>
              <LifecycleTimeline currentStatus={issue.status} updates={updates} />
            </Card>
          </div>
        )}

        {/* Empty state / intro */}
        {!issue && !loading && !error && (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center">
              <Ticket size={28} className="text-accent" />
            </div>
            <div>
              <p className="font-semibold text-textPrimary">Enter your Ticket ID above</p>
              <p className="text-sm text-textSecondary mt-1 max-w-xs mx-auto">
                Your ticket ID was provided when you submitted your report. It looks like <span className="font-mono font-bold text-accent">CH-2026-XXXX</span>.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
