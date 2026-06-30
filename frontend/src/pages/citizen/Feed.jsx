import { useEffect, useState } from "react";
import { Plus, MapPin, ThumbsUp, Filter, Search, Ticket, X } from "lucide-react";
import { issues } from "../../lib/api";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { ReportModal } from "./ReportModal";
import { PriorityScoreCard } from "../../components/PriorityScoreCard";
import { LifecycleTimeline } from "../../components/LifecycleTimeline";
import { formatDistanceToNow } from "date-fns";
import { Map } from "../../components/Map";
import { useNavigate } from "react-router-dom";

const STATUSES = ["", "Submitted", "Verified", "Assigned", "In Progress", "Resolved"];
const SEVERITIES = ["", "low", "medium", "high", "critical"];
const CATEGORIES = ["", "Road", "Water", "Electricity", "Sanitation", "Public Safety", "Environment", "Other"];

export function Feed() {
  const [issueList, setIssueList] = useState([]);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [ticketSearch, setTicketSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  // Filters
  const [filterStatus, setFilterStatus] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  const citizenId = localStorage.getItem("user_id");
  const navigate = useNavigate();

  const loadIssues = async () => {
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterSeverity) params.severity = filterSeverity;
      if (filterCategory) params.category = filterCategory;
      const res = await issues.getAll(params);
      setIssueList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadIssues();
  }, [filterStatus, filterSeverity, filterCategory]);

  const handleUpvote = async (id) => {
    try {
      await issues.upvote(id, citizenId);
      loadIssues();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTicketSearch = (e) => {
    e.preventDefault();
    if (ticketSearch.trim()) {
      navigate(`/track/${ticketSearch.trim().toUpperCase()}`);
    }
  };

  const activeFilters = [filterStatus, filterSeverity, filterCategory].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      {/* Top Navbar */}
      <header className="sticky top-0 z-10 bg-surface border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <h1 className="text-xl font-bold flex-shrink-0">Local Feed</h1>
          <form onSubmit={handleTicketSearch} className="flex-1 relative max-w-xs hidden sm:flex">
            <Ticket size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-textSecondary" />
            <input
              className="w-full pl-8 pr-3 h-8 text-xs font-mono border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-accent bg-background"
              placeholder="Track ticket e.g. CH-2026-0001"
              value={ticketSearch}
              onChange={(e) => setTicketSearch(e.target.value.toUpperCase())}
            />
          </form>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className={`gap-1.5 ${activeFilters > 0 ? "border-accent text-accent" : ""}`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter size={14} />
              {activeFilters > 0 ? `Filters (${activeFilters})` : "Filter"}
            </Button>
            <Button onClick={() => setIsReportModalOpen(true)} size="sm" className="gap-1.5">
              <Plus size={16} />
              Report
            </Button>
          </div>
        </div>

        {/* Filter Bar */}
        {showFilters && (
          <div className="border-t border-border bg-gray-50 px-4 py-3">
            <div className="max-w-2xl mx-auto flex flex-wrap gap-2 items-center">
              <select
                className="flex-1 min-w-[120px] h-8 text-xs border border-border rounded-lg px-2 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">All Statuses</option>
                {STATUSES.slice(1).map(s => <option key={s}>{s}</option>)}
              </select>
              <select
                className="flex-1 min-w-[120px] h-8 text-xs border border-border rounded-lg px-2 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
              >
                <option value="">All Severities</option>
                {SEVERITIES.slice(1).map(s => <option key={s} className="capitalize">{s}</option>)}
              </select>
              <select
                className="flex-1 min-w-[120px] h-8 text-xs border border-border rounded-lg px-2 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {CATEGORIES.slice(1).map(c => <option key={c}>{c}</option>)}
              </select>
              {activeFilters > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs gap-1"
                  onClick={() => { setFilterStatus(""); setFilterSeverity(""); setFilterCategory(""); }}
                >
                  <X size={12} />Clear
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto p-4 space-y-4">
        {/* Track by Ticket (mobile) */}
        <form onSubmit={handleTicketSearch} className="flex gap-2 sm:hidden">
          <div className="relative flex-1">
            <Ticket size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-textSecondary" />
            <input
              className="w-full pl-8 pr-3 h-9 text-xs font-mono border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-accent"
              placeholder="Track ticket (CH-2026-XXXX)"
              value={ticketSearch}
              onChange={(e) => setTicketSearch(e.target.value.toUpperCase())}
            />
          </div>
          <Button type="submit" size="sm" variant="outline" className="gap-1 text-xs px-3">
            <Search size={14} /> Track
          </Button>
        </form>

        {/* Map Header */}
        <div className="h-48 rounded-xl overflow-hidden shadow-sm border border-border relative z-0">
          <Map issues={issueList} />
        </div>

        <div className="flex justify-between items-center">
          <h2 className="font-semibold text-textSecondary">
            {issueList.length} {issueList.length === 1 ? "Issue" : "Issues"} Nearby
          </h2>
        </div>

        {/* Issue Cards */}
        {issueList.length === 0 && (
          <div className="text-center py-12 text-textSecondary">
            <p className="font-medium">No issues found</p>
            <p className="text-sm mt-1">Try adjusting your filters or be the first to report!</p>
          </div>
        )}

        {issueList.map((issue) => (
          <Card key={issue.id} className="p-4 flex flex-col gap-3 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={issue.severity}>{issue.category}</Badge>
                <Badge variant={issue.status}>{issue.status}</Badge>
                {issue.ticket_id && (
                  <span className="font-mono text-[10px] text-accent bg-blue-50 px-1.5 py-0.5 rounded">
                    {issue.ticket_id}
                  </span>
                )}
              </div>
              {/* Priority Score compact */}
              <PriorityScoreCard score={issue.priority_score} compact />
            </div>

            <h3 className="text-base font-bold line-clamp-2">{issue.title}</h3>

            <div className="flex items-center text-textSecondary text-xs gap-1">
              <MapPin size={12} />
              <span>{issue.location_label}</span>
              <span className="mx-1">•</span>
              {issue.created_at && (
                <span>{formatDistanceToNow(new Date(issue.created_at))} ago</span>
              )}
            </div>

            {/* Compact lifecycle */}
            <LifecycleTimeline currentStatus={issue.status} updates={[]} compact />

            <div className="flex items-center justify-between mt-1 pt-3 border-t border-border">
              <span className="text-xs text-textSecondary font-medium">
                👥 {issue.report_count} {issue.report_count === 1 ? "resident" : "residents"} reported
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs h-8"
                  onClick={() => setExpandedId(expandedId === issue.id ? null : issue.id)}
                >
                  {expandedId === issue.id ? "Less" : "Details"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs h-8"
                  onClick={() => handleUpvote(issue.id)}
                >
                  <ThumbsUp size={14} />
                  Support
                </Button>
              </div>
            </div>

            {/* Expanded detail */}
            {expandedId === issue.id && (
              <div className="border-t border-border pt-3 space-y-3 animate-in fade-in slide-in-from-top-2">
                {issue.professional_description && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-xs font-semibold text-blue-600 mb-1">Complaint Description</p>
                    <p className="text-xs text-blue-900 leading-relaxed">{issue.professional_description}</p>
                  </div>
                )}
                <PriorityScoreCard
                  score={issue.priority_score}
                  reasoning={issue.score_reasoning || []}
                  severity={issue.severity}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-2 text-xs h-8"
                  onClick={() => navigate(`/track/${issue.ticket_id}`)}
                >
                  <Ticket size={14} /> Track Full Timeline
                </Button>
              </div>
            )}
          </Card>
        ))}
      </main>

      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSuccess={loadIssues}
      />

      {/* FAB for Mobile */}
      <div className="fixed bottom-6 right-6 md:hidden z-20">
        <Button
          className="rounded-full shadow-lg h-14 w-14"
          size="icon"
          onClick={() => setIsReportModalOpen(true)}
        >
          <Plus size={24} />
        </Button>
      </div>
    </div>
  );
}
