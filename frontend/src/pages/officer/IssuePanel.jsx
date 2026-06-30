import { useEffect, useState } from "react";
import { X, MapPin, Send, Upload, CheckCircle2, Loader2, Eye, EyeOff } from "lucide-react";
import { issues } from "../../lib/api";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { PriorityScoreCard } from "../../components/PriorityScoreCard";
import { LifecycleTimeline } from "../../components/LifecycleTimeline";

const STATUSES = ["Submitted", "Verified", "Assigned", "In Progress", "Resolved"];

export function IssuePanel({ issueId, isOpen, onClose, onUpdate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");
  const [department, setDepartment] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [completionPhoto, setCompletionPhoto] = useState(null);  // base64
  const [completionPhotoFile, setCompletionPhotoFile] = useState(null);
  const [showOriginal, setShowOriginal] = useState(false);

  useEffect(() => {
    if (!issueId) return;
    const fetchIssue = async () => {
      setLoading(true);
      try {
        const res = await issues.getById(issueId);
        setData(res.data);
        setStatus(res.data.issue.status);
        setDepartment(res.data.issue.assigned_department || res.data.issue.department || "");
        setNote("");
        setResolutionNotes(res.data.issue.resolution_notes || "");
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchIssue();
  }, [issueId]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompletionPhotoFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const b64 = ev.target.result.split(",")[1];
      setCompletionPhoto(b64);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const payload = {
        new_status: status,
        note: note,
        officer_id: 4,
        department: department || null,
      };
      if (status === "Resolved") {
        payload.resolution_notes = resolutionNotes;
        if (completionPhoto) payload.completion_photo_base64 = completionPhoto;
      }
      const res = await issues.updateStatus(issueId, payload);
      setData({ issue: res.data.issue, updates: res.data.updates });
      setNote("");
      setCompletionPhoto(null);
      setCompletionPhotoFile(null);
      onUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const issue = data?.issue;
  const updates = data?.updates || [];

  return (
    <div className="absolute right-0 top-0 bottom-0 w-full md:w-[420px] bg-surface border-l border-border shadow-2xl flex flex-col z-10 overflow-hidden
                    animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between bg-gray-50 flex-shrink-0">
        <div>
          <h3 className="font-bold text-base">Issue Detail</h3>
          {issue?.ticket_id && (
            <p className="font-mono text-xs text-accent mt-0.5">{issue.ticket_id}</p>
          )}
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-gray-200 rounded-md transition-colors">
          <X size={18} />
        </button>
      </div>

      {loading || !data ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-textSecondary">
            <Loader2 size={28} className="animate-spin text-accent" />
            <p className="text-sm">Loading issue details...</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {/* Issue Info */}
          <div>
            <div className="flex justify-between items-start mb-2 gap-2">
              <Badge variant={issue.severity}>{issue.category}</Badge>
              <Badge variant={issue.status}>{issue.status}</Badge>
            </div>
            <h2 className="text-lg font-bold mb-2">{issue.title}</h2>
            <div className="flex items-center text-sm text-textSecondary gap-1.5 mb-3">
              <MapPin size={13} /> {issue.location_label}
            </div>

            {/* AI Confidence */}
            {issue.confidence_score > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs text-textSecondary">AI Confidence:</span>
                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden max-w-[100px]">
                  <div
                    className="h-full bg-accent rounded-full"
                    style={{ width: `${Math.round(issue.confidence_score * 100)}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-accent">
                  {Math.round(issue.confidence_score * 100)}%
                </span>
              </div>
            )}

            {/* Description toggle */}
            <div className="bg-blue-50 p-3.5 rounded-xl border border-blue-100">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-semibold text-blue-600">
                  {showOriginal ? "Original Report" : "AI Complaint Description"}
                </p>
                {issue.original_description && (
                  <button
                    className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700"
                    onClick={() => setShowOriginal(!showOriginal)}
                  >
                    {showOriginal ? <Eye size={11} /> : <EyeOff size={11} />}
                    {showOriginal ? "Show AI version" : "Show original"}
                  </button>
                )}
              </div>
              <p className="text-sm text-blue-900 leading-relaxed">
                {showOriginal
                  ? (issue.original_description || "No original description")
                  : (issue.professional_description || issue.ai_summary || "No description")}
              </p>
            </div>
          </div>

          {/* Priority Score Card */}
          <PriorityScoreCard
            score={issue.priority_score}
            reasoning={issue.score_reasoning || []}
            severity={issue.severity}
          />

          {/* Action Panel */}
          <div className="border border-border rounded-xl p-4 bg-gray-50">
            <h4 className="font-semibold mb-3 text-sm">Update Status</h4>

            {/* Status Select */}
            <select
              className="w-full p-2 border border-border rounded-lg mb-3 text-sm focus:outline-none focus:ring-1 focus:ring-accent bg-white"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>

            {/* Department */}
            <input
              className="w-full p-2 border border-border rounded-lg mb-3 text-sm focus:outline-none focus:ring-1 focus:ring-accent bg-white"
              placeholder="Assign department..."
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />

            {/* Note */}
            <textarea
              placeholder="Add a note or public update..."
              className="w-full p-2 border border-border rounded-lg text-sm mb-3 resize-none h-20 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            {/* Resolution fields (when Resolved) */}
            {status === "Resolved" && (
              <div className="space-y-3 mb-3 p-3 bg-green-50 border border-green-100 rounded-lg">
                <p className="text-xs font-semibold text-green-700">Resolution Evidence</p>
                <textarea
                  placeholder="Resolution notes (what was done)..."
                  className="w-full p-2 border border-green-200 rounded-lg text-sm resize-none h-16 focus:outline-none focus:ring-1 focus:ring-green-400 bg-white"
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                />
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    id="completion-photo"
                    className="hidden"
                    onChange={handlePhotoChange}
                  />
                  <label
                    htmlFor="completion-photo"
                    className="flex items-center gap-2 cursor-pointer text-xs text-green-700 font-medium hover:text-green-900"
                  >
                    <Upload size={13} />
                    {completionPhotoFile ? `✓ ${completionPhotoFile.name}` : "Upload completion photo"}
                  </label>
                </div>
              </div>
            )}

            <Button
              className="w-full gap-2"
              onClick={handleUpdate}
              disabled={saving}
            >
              {saving
                ? <><Loader2 size={15} className="animate-spin" /> Saving...</>
                : <><Send size={15} /> Save Update</>}
            </Button>
          </div>

          {/* Lifecycle Timeline */}
          <div>
            <h4 className="font-semibold mb-4">Issue Timeline</h4>
            <LifecycleTimeline currentStatus={issue.status} updates={updates} />
          </div>

          {/* Resolution Evidence (if resolved) */}
          {issue.status === "Resolved" && (issue.resolution_notes || issue.completion_photo_path) && (
            <div className="border border-green-200 bg-green-50 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-green-700">
                <CheckCircle2 size={16} />
                <span className="font-semibold text-sm">Resolution Evidence</span>
              </div>
              {issue.resolution_notes && (
                <p className="text-sm text-green-900">{issue.resolution_notes}</p>
              )}
              {issue.completion_photo_path && (
                <img
                  src={`data:image/jpeg;base64,${issue.completion_photo_path}`}
                  alt="Completion photo"
                  className="w-full max-h-40 object-cover rounded-lg border border-green-200"
                  onError={(e) => { e.target.style.display = "none"; }}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
