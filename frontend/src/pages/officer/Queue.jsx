import { useEffect, useState } from "react";
import { issues } from "../../lib/api";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { PriorityScoreCard } from "../../components/PriorityScoreCard";
import { Filter, MoreVertical, LayoutDashboard, X, ChevronDown } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useNavigate } from "react-router-dom";
import { IssuePanel } from "./IssuePanel";

const STATUSES = ["Submitted", "Verified", "Assigned", "In Progress", "Resolved"];
const SEVERITIES = ["low", "medium", "high", "critical"];
const CATEGORIES = ["Road", "Water", "Electricity", "Sanitation", "Public Safety", "Environment", "Other"];

export function Queue() {
  const [issueList, setIssueList] = useState([]);
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  // Filters
  const [filterStatus, setFilterStatus] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  const loadIssues = async () => {
    try {
      const params = { sort_by: "priority_score" };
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
    const interval = setInterval(loadIssues, 30000);
    return () => clearInterval(interval);
  }, [filterStatus, filterSeverity, filterCategory]);

  const activeFilters = [filterStatus, filterSeverity, filterCategory].filter(Boolean).length;

  const clearFilters = () => {
    setFilterStatus(""); setFilterSeverity(""); setFilterCategory("");
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-surface border-r border-border hidden md:flex flex-col flex-shrink-0">
        <div className="p-6">
          <h1 className="text-xl font-bold text-accent">Community Hero</h1>
          <p className="text-xs text-textSecondary uppercase tracking-widest mt-1">Officer Portal</p>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <Button variant="ghost" className="w-full justify-start gap-3 bg-gray-100 text-accent font-semibold">
            <MoreVertical size={18} />
            Prioritized Queue
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={() => navigate('/analytics')}>
            <LayoutDashboard size={18} />
            Analytics
          </Button>
        </nav>
        {/* Stats */}
        <div className="p-4 border-t border-border">
          <p className="text-xs text-textSecondary mb-2">Queue Summary</p>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-textSecondary">Total Issues</span>
              <span className="font-bold">{issueList.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-red-500">Critical (≥75)</span>
              <span className="font-bold text-red-600">
                {issueList.filter(i => i.priority_score >= 75).length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-orange-500">High (≥50)</span>
              <span className="font-bold text-orange-600">
                {issueList.filter(i => i.priority_score >= 50 && i.priority_score < 75).length}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-surface border-b border-border p-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-xl font-bold">Prioritized Queue</h2>
            <p className="text-xs text-textSecondary mt-0.5">Sorted by AI priority score · Auto-refreshes every 30s</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={activeFilters > 0 ? "primary" : "outline"}
              size="sm"
              className="gap-1.5"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter size={15} />
              {activeFilters > 0 ? `Filters (${activeFilters})` : "Filter"}
              <ChevronDown size={13} className={`transition-transform ${showFilters ? "rotate-180" : ""}`} />
            </Button>
          </div>
        </header>

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-gray-50 border-b border-border px-4 py-3 flex-shrink-0">
            <div className="flex flex-wrap gap-2 items-center">
              <select
                className="h-8 text-xs border border-border rounded-lg px-2 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">All Statuses</option>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
              <select
                className="h-8 text-xs border border-border rounded-lg px-2 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
              >
                <option value="">All Severities</option>
                {SEVERITIES.map(s => <option key={s} className="capitalize">{s}</option>)}
              </select>
              <select
                className="h-8 text-xs border border-border rounded-lg px-2 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              {activeFilters > 0 && (
                <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={clearFilters}>
                  <X size={12} /> Clear All
                </Button>
              )}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-auto p-4 md:p-6 flex gap-6 relative">
          <div className={`flex-1 transition-all duration-300 ${selectedIssueId ? 'mr-0 md:mr-[420px]' : ''}`}>
            <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b border-border">
                  <tr>
                    <th className="p-4 font-semibold text-textSecondary text-xs uppercase tracking-wide">Priority</th>
                    <th className="p-4 font-semibold text-textSecondary text-xs uppercase tracking-wide">Issue</th>
                    <th className="p-4 font-semibold text-textSecondary text-xs uppercase tracking-wide hidden lg:table-cell">Category</th>
                    <th className="p-4 font-semibold text-textSecondary text-xs uppercase tracking-wide hidden md:table-cell">Location</th>
                    <th className="p-4 font-semibold text-textSecondary text-xs uppercase tracking-wide hidden xl:table-cell">Age</th>
                    <th className="p-4 font-semibold text-textSecondary text-xs uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {issueList.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-textSecondary text-sm">
                        No issues match the current filters.
                      </td>
                    </tr>
                  )}
                  {issueList.map((issue) => (
                    <tr
                      key={issue.id}
                      className={`hover:bg-gray-50 cursor-pointer transition-colors ${selectedIssueId === issue.id ? "bg-blue-50 border-l-2 border-l-accent" : ""}`}
                      onClick={() => setSelectedIssueId(issue.id)}
                    >
                      <td className="p-4">
                        <PriorityScoreCard score={issue.priority_score} compact />
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-textPrimary line-clamp-1 text-sm">{issue.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-xs text-textSecondary">
                            👥 {issue.report_count} reports
                          </p>
                          {issue.ticket_id && (
                            <span className="font-mono text-[10px] text-accent">{issue.ticket_id}</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <Badge variant={issue.severity}>{issue.category}</Badge>
                      </td>
                      <td className="p-4 text-xs text-textSecondary hidden md:table-cell max-w-[150px] truncate">
                        {issue.location_label}
                      </td>
                      <td className="p-4 text-xs text-textSecondary hidden xl:table-cell">
                        {issue.created_at ? formatDistanceToNow(new Date(issue.created_at)) : "—"}
                      </td>
                      <td className="p-4">
                        <Badge variant={issue.status}>{issue.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Drawer (IssuePanel) */}
          <IssuePanel
            issueId={selectedIssueId}
            isOpen={!!selectedIssueId}
            onClose={() => setSelectedIssueId(null)}
            onUpdate={loadIssues}
          />
        </div>
      </main>
    </div>
  );
}
