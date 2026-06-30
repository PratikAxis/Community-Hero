import { useState, useRef } from "react";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { DuplicateModal } from "../../components/DuplicateModal";
import { Map } from "../../components/Map";
import { issues } from "../../lib/api";
import {
  Camera, CheckCircle2, Loader2, Sparkles, RefreshCw, Edit3,
  MapPin, AlertTriangle, ChevronRight, X, ImagePlus, Ticket
} from "lucide-react";

// Step labels for the progress indicator
const STEPS = ["Describe", "Analyze", "Review", "Location", "Submit"];

export function ReportModal({ isOpen, onClose, onSuccess }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [supporting, setSupporting] = useState(null);
  const fileInputRef = useRef(null);

  // Step 1 inputs
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);       // File object
  const [imageBase64, setImageBase64] = useState(null);   // base64 string
  const [imageMime, setImageMime] = useState("image/jpeg");

  // Step 3 AI result (editable)
  const [aiResult, setAiResult] = useState(null);
  const [editMode, setEditMode] = useState(false);

  // Step 4 location
  const [position, setPosition] = useState(null);

  // Step 5 — duplicates + result
  const [duplicates, setDuplicates] = useState([]);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);

  const citizenId = parseInt(localStorage.getItem("user_id") || "1");

  // ── Image handling ─────────────────────────────────────────────
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImageMime(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = (ev) => {
      // Strip data:image/xxx;base64, prefix
      const full = ev.target.result;
      const b64 = full.split(",")[1];
      setImageBase64(b64);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const syntheticEvent = { target: { files: [file] } };
      handleImageChange(syntheticEvent);
    }
  };

  // ── Step 2: AI Analysis ────────────────────────────────────────
  const handleAnalyze = async () => {
    setLoading(true);
    setStep(2); // Show loading screen
    try {
      const res = await issues.analyze({
        description: description.trim(),
        image_base64: imageBase64 || null,
        image_mime: imageMime,
      });
      setAiResult(res.data);
      setStep(3); // AI result preview
    } catch (err) {
      console.error("Analyze error:", err);
      // Fallback — create a basic result
      setAiResult({
        title: description.slice(0, 60),
        category: "Other",
        department: "General Services",
        severity: "medium",
        priority_level: "Medium",
        professional_description: description,
        confidence_score: 0.5,
        estimated_response_days: 5,
      });
      setStep(3);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    setLoading(true);
    try {
      const res = await issues.analyze({
        description: description.trim(),
        image_base64: imageBase64 || null,
        image_mime: imageMime,
      });
      setAiResult(res.data);
      setEditMode(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ── Step 5: Duplicate check + submit ──────────────────────────
  const handleCheckAndSubmit = async () => {
    if (!position || !aiResult) return;
    setLoading(true);
    try {
      // Check for duplicates first
      const dupRes = await issues.checkDuplicates({
        location_lat: position.lat,
        location_lng: position.lng,
        category: aiResult.category,
        description: description.trim(),
      });

      if (dupRes.data.count > 0) {
        setDuplicates(dupRes.data.duplicates);
        setShowDuplicates(true);
        setLoading(false);
        return;
      }

      await doSubmit();
    } catch (err) {
      console.error(err);
      await doSubmit(); // Submit anyway on error
    } finally {
      setLoading(false);
    }
  };

  const doSubmit = async () => {
    setLoading(true);
    try {
      const res = await issues.create({
        original_description: description,
        location_lat: position.lat,
        location_lng: position.lng,
        location_label: "Selected Location",
        image_base64: imageBase64 || null,
        citizen_id: citizenId,
        // AI-analyzed fields
        title: aiResult?.title,
        category: aiResult?.category,
        department: aiResult?.department,
        severity: aiResult?.severity,
        priority_level: aiResult?.priority_level,
        professional_description: aiResult?.professional_description,
        confidence_score: aiResult?.confidence_score,
      });
      setSubmissionResult(res.data);
      setShowDuplicates(false);
      setStep(5); // Success
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSupport = async (issueId) => {
    setSupporting(issueId);
    try {
      await issues.support(issueId, citizenId);
      setShowDuplicates(false);
      setSubmissionResult({ status: "supported", issue_id: issueId });
      setStep(5);
    } catch (err) {
      console.error(err);
    } finally {
      setSupporting(null);
    }
  };

  const resetAndClose = () => {
    setStep(1); setLoading(false); setDescription(""); setImageFile(null);
    setImageBase64(null); setAiResult(null); setEditMode(false);
    setPosition(null); setDuplicates([]); setShowDuplicates(false);
    setSubmissionResult(null);
    onSuccess?.();
    onClose();
  };

  const confidencePct = aiResult ? Math.round((aiResult.confidence_score || 0) * 100) : 0;
  const confidenceColor = confidencePct >= 80 ? "bg-green-100 text-green-700" :
    confidencePct >= 60 ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700";

  return (
    <>
      <Modal isOpen={isOpen} onClose={resetAndClose} title="Report an Issue" className="max-w-[580px]">
        {/* Progress Bar */}
        {step < 5 && (
          <div className="mb-6">
            <div className="flex justify-between mb-2">
              {STEPS.map((label, i) => (
                <div key={label} className="flex flex-col items-center gap-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors
                    ${step > i + 1 ? "bg-accent text-white" : step === i + 1 ? "bg-blue-100 text-accent border-2 border-accent" : "bg-gray-100 text-gray-400"}`}>
                    {step > i + 1 ? <CheckCircle2 size={14} /> : i + 1}
                  </div>
                  <span className={`text-[10px] hidden sm:block ${step === i + 1 ? "text-accent font-semibold" : "text-gray-400"}`}>{label}</span>
                </div>
              ))}
            </div>
            <div className="relative h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-accent rounded-full transition-all duration-500"
                style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* ── Step 1: Describe + Photo ── */}
        {step === 1 && (
          <div className="space-y-5">
            {/* Image Upload */}
            <div>
              <label className="block text-sm font-semibold mb-2">Upload Photo <span className="text-textSecondary font-normal">(optional, improves AI accuracy)</span></label>
              <div
                className={`border-2 border-dashed rounded-xl transition-colors cursor-pointer overflow-hidden
                  ${imageFile ? "border-accent bg-blue-50" : "border-border bg-gray-50 hover:bg-gray-100 hover:border-accent"}`}
                onClick={() => !imageFile && fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                {imageFile ? (
                  <div className="relative">
                    <img
                      src={URL.createObjectURL(imageFile)}
                      alt="Preview"
                      className="w-full max-h-48 object-cover"
                    />
                    <button
                      className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                      onClick={(e) => { e.stopPropagation(); setImageFile(null); setImageBase64(null); }}
                    >
                      <X size={14} />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
                      ✓ Photo ready
                    </div>
                  </div>
                ) : (
                  <div className="p-8 flex flex-col items-center gap-3 text-center">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-border">
                      <ImagePlus size={22} className="text-textSecondary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-textSecondary">Click to upload or drag & drop</p>
                      <p className="text-xs text-gray-400 mt-0.5">JPG, PNG up to 10MB</p>
                    </div>
                  </div>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold mb-2">Describe the problem</label>
              <textarea
                className="w-full min-h-[110px] p-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-accent resize-none text-sm"
                placeholder="e.g. Deep pothole near the main bus stop causing damage to vehicles..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                autoFocus
              />
            </div>

            <Button
              className="w-full gap-2 h-11"
              onClick={handleAnalyze}
              disabled={!description.trim() && !imageFile}
            >
              <Sparkles size={16} />
              Analyze with AI
            </Button>
          </div>
        )}

        {/* ── Step 2: AI Loading ── */}
        {step === 2 && (
          <div className="flex flex-col items-center justify-center py-14 space-y-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center">
                <Sparkles size={36} className="text-accent animate-pulse" />
              </div>
              <div className="absolute -inset-2 rounded-full border-4 border-accent/30 animate-ping" />
            </div>
            <div className="text-center">
              <p className="font-bold text-lg text-textPrimary">AI is analyzing your report</p>
              <p className="text-sm text-textSecondary mt-1">Classifying issue type, severity & department...</p>
            </div>
            <div className="w-48 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-accent rounded-full animate-[loading_1.5s_ease-in-out_infinite]" style={{ width: "60%" }} />
            </div>
          </div>
        )}

        {/* ── Step 3: AI Result Preview (Editable) ── */}
        {step === 3 && aiResult && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-accent" />
                <span className="font-semibold text-sm">AI Analysis Complete</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${confidenceColor}`}>
                  {confidencePct}% confidence
                </span>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={handleRegenerate} disabled={loading}>
                  {loading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                  Regenerate
                </Button>
                <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={() => setEditMode(!editMode)}>
                  <Edit3 size={12} />
                  {editMode ? "Done" : "Edit"}
                </Button>
              </div>
            </div>

            {/* Analysis Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4 space-y-4">
              {/* Title */}
              <div>
                <label className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Issue Title</label>
                {editMode ? (
                  <input
                    className="w-full mt-1 p-2 rounded-lg border border-border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-accent"
                    value={aiResult.title}
                    onChange={(e) => setAiResult({ ...aiResult, title: e.target.value })}
                  />
                ) : (
                  <p className="font-bold text-textPrimary mt-0.5">{aiResult.title}</p>
                )}
              </div>

              {/* Category + Severity + Dept */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Category</label>
                  {editMode ? (
                    <select
                      className="w-full mt-1 p-1.5 rounded border border-border text-xs focus:outline-none focus:ring-1 focus:ring-accent"
                      value={aiResult.category}
                      onChange={(e) => setAiResult({ ...aiResult, category: e.target.value })}
                    >
                      {["Road", "Water", "Electricity", "Sanitation", "Public Safety", "Environment", "Other"].map(c => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  ) : (
                    <p className="mt-0.5"><Badge variant={aiResult.severity}>{aiResult.category}</Badge></p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Severity</label>
                  {editMode ? (
                    <select
                      className="w-full mt-1 p-1.5 rounded border border-border text-xs focus:outline-none focus:ring-1 focus:ring-accent"
                      value={aiResult.severity}
                      onChange={(e) => setAiResult({ ...aiResult, severity: e.target.value })}
                    >
                      {["low", "medium", "high", "critical"].map(s => <option key={s}>{s}</option>)}
                    </select>
                  ) : (
                    <p className="mt-0.5"><Badge variant={aiResult.severity}>{aiResult.severity}</Badge></p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Priority</label>
                  <p className="mt-0.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold
                      ${aiResult.priority_level === "Critical" ? "bg-red-100 text-red-700" :
                        aiResult.priority_level === "High" ? "bg-orange-100 text-orange-700" :
                        aiResult.priority_level === "Medium" ? "bg-blue-100 text-blue-700" :
                        "bg-green-100 text-green-700"}`}>
                      {aiResult.priority_level}
                    </span>
                  </p>
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Responsible Department</label>
                {editMode ? (
                  <input
                    className="w-full mt-1 p-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                    value={aiResult.department}
                    onChange={(e) => setAiResult({ ...aiResult, department: e.target.value })}
                  />
                ) : (
                  <p className="text-sm text-textPrimary mt-0.5 flex items-center gap-1.5">
                    🏛 {aiResult.department}
                  </p>
                )}
              </div>

              {/* Professional Description */}
              <div>
                <label className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Professional Complaint</label>
                {editMode ? (
                  <textarea
                    className="w-full mt-1 p-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-accent resize-none min-h-[80px]"
                    value={aiResult.professional_description}
                    onChange={(e) => setAiResult({ ...aiResult, professional_description: e.target.value })}
                  />
                ) : (
                  <p className="text-sm text-textSecondary mt-0.5 leading-relaxed">{aiResult.professional_description}</p>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Back</Button>
              <Button className="flex-1 gap-2" onClick={() => setStep(4)}>
                Confirm & Add Location <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        )}

        {/* ── Step 4: Location ── */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <p className="text-sm font-semibold mb-1 flex items-center gap-2">
                <MapPin size={16} className="text-accent" /> Pin the Issue Location
              </p>
              <p className="text-xs text-textSecondary mb-3">Click on the map to mark the exact location</p>
              <div className="h-[240px] rounded-xl overflow-hidden border border-border">
                <Map readOnly={false} position={position} setPosition={setPosition} />
              </div>
            </div>

            {position && (
              <div className="flex items-center gap-2 p-2.5 bg-green-50 border border-green-100 rounded-lg text-sm text-green-700">
                <CheckCircle2 size={16} />
                Location pinned: {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setStep(3)} disabled={loading}>Back</Button>
              <Button
                className="flex-1 gap-2 h-11"
                onClick={handleCheckAndSubmit}
                disabled={!position || loading}
              >
                {loading ? <><Loader2 size={16} className="animate-spin" /> Checking...</> : <>Submit Report <ChevronRight size={16} /></>}
              </Button>
            </div>
          </div>
        )}

        {/* ── Step 5: Success ── */}
        {step === 5 && submissionResult && (
          <div className="text-center space-y-6 py-4">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 size={42} />
            </div>

            <div>
              <h3 className="text-2xl font-bold mb-2">
                {submissionResult.status === "supported" ? "Report Supported!" : "Report Submitted!"}
              </h3>
              <p className="text-textSecondary text-sm max-w-sm mx-auto">
                {submissionResult.status === "supported"
                  ? "You've added your support to an existing report. It will be prioritized accordingly."
                  : "Your complaint has been submitted and classified. The relevant department has been notified."}
              </p>
            </div>

            {submissionResult.issue?.ticket_id && (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4 text-left space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <Ticket size={16} className="text-accent" />
                  <span className="font-semibold text-sm text-accent">Your Ticket ID</span>
                </div>
                <p className="text-2xl font-black font-mono text-textPrimary tracking-wider">
                  {submissionResult.issue.ticket_id}
                </p>
                <p className="text-xs text-textSecondary">Use this ID to track your issue status anytime</p>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-blue-100 text-sm">
                  <div>
                    <p className="text-xs text-textSecondary">Category</p>
                    <p className="font-medium">{submissionResult.issue.category}</p>
                  </div>
                  <div>
                    <p className="text-xs text-textSecondary">Priority</p>
                    <p className="font-medium">{submissionResult.issue.priority_level || submissionResult.issue.severity}</p>
                  </div>
                  <div>
                    <p className="text-xs text-textSecondary">Est. Response</p>
                    <p className="font-medium">3–5 business days</p>
                  </div>
                  <div>
                    <p className="text-xs text-textSecondary">Department</p>
                    <p className="font-medium text-xs">{submissionResult.issue.department}</p>
                  </div>
                </div>
              </div>
            )}

            <Button className="w-full h-11" onClick={resetAndClose}>
              Back to Feed
            </Button>
          </div>
        )}
      </Modal>

      {/* Duplicate Detection Modal */}
      <DuplicateModal
        isOpen={showDuplicates}
        onClose={() => setShowDuplicates(false)}
        duplicates={duplicates}
        onSupport={handleSupport}
        onReportAnyway={() => { setShowDuplicates(false); doSubmit(); }}
        supporting={supporting}
      />
    </>
  );
}
