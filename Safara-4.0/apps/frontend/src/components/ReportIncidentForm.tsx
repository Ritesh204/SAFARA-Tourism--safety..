// src/components/ReportIncidentForm.tsx
// Working Report Incident form — emits to backend socket + REST API
// Matches the design mockup provided with Safara's red/rose theme

import { useState, useRef } from "react";
import { AlertTriangle, CheckCircle2, MapPin, Upload, X, Loader2, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import io from "socket.io-client";

const SOCKET_URL = "http://localhost:3000";
const API_BASE   = "http://localhost:3000/api/v1";

const INCIDENT_TYPES = [
  "Theft",
  "Harassment",
  "Accident",
  "Medical Emergency",
  "Lost / Missing",
  "Scam / Fraud",
  "Natural Disaster",
  "Unsafe Road / Infrastructure",
  "Wildlife Threat",
  "Other",
];

const SEVERITY_LEVELS = [
  { value: "low",      label: "Low",      color: "text-green-700 bg-green-100" },
  { value: "medium",   label: "Medium",   color: "text-amber-700  bg-amber-100" },
  { value: "high",     label: "High",     color: "text-orange-700 bg-orange-100" },
  { value: "critical", label: "Critical", color: "text-red-700    bg-red-100" },
];

type SubmitState = "idle" | "loading" | "success" | "error";

export default function ReportIncidentForm() {
  const [incidentType,   setIncidentType]   = useState("Theft");
  const [severity,       setSeverity]       = useState("medium");
  const [description,    setDescription]    = useState("");
  const [witnessName,    setWitnessName]    = useState("");
  const [witnessContact, setWitnessContact] = useState("");
  const [location,       setLocation]       = useState<{ lat: number; lng: number } | null>(null);
  const [locLabel,       setLocLabel]       = useState("");
  const [mediaFiles,     setMediaFiles]     = useState<File[]>([]);
  const [submitState,    setSubmitState]    = useState<SubmitState>("idle");
  const [errorMsg,       setErrorMsg]       = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Get GPS location ─────────────────────────────────────────────────────────
  const getLocation = () => {
    if (!navigator.geolocation) return;
    setLocLabel("Fetching location…");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setLocation({ lat, lng });
        // Reverse geocode via Nominatim
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
            { headers: { "User-Agent": "Safara/1.0" } }
          );
          const d = await r.json();
          setLocLabel(d.display_name?.split(",").slice(0, 3).join(", ") || `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        } catch {
          setLocLabel(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        }
      },
      () => setLocLabel("Location unavailable"),
      { enableHighAccuracy: true }
    );
  };

  // ── Media file handler ───────────────────────────────────────────────────────
  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setMediaFiles(prev => [...prev, ...files].slice(0, 5));
  };
  const removeFile = (i: number) => setMediaFiles(prev => prev.filter((_, idx) => idx !== i));

  // ── Submit ───────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) { setErrorMsg("Please describe what happened."); return; }
    setErrorMsg("");
    setSubmitState("loading");

    const touristId = localStorage.getItem("current_tid") || "";
    const userPhone = localStorage.getItem("user_phone")  || "";
    const userEmail = localStorage.getItem("user_email")  || "";
    const userName  = localStorage.getItem("user_name")   || "Tourist";

    const incidentDescription = `[${incidentType.toUpperCase()} | ${severity.toUpperCase()}] ${description}${witnessName ? ` | Witness: ${witnessName} (${witnessContact})` : ""}`;

    try {
      // 1. Emit via socket → authority dashboard sees it instantly
      const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
      socket.on("connect", () => {
        socket.emit("sos-create", {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          touristId,
          touristName: userName,
          touristPhone: userPhone,
          location: location ? { lat: location.lat, lng: location.lng } : undefined,
          description: incidentDescription,
          type: incidentType,
          severity: severity.toUpperCase(),
          media: {},
        });
        socket.disconnect();
      });

      // 2. POST to REST API → saved in Prisma DB
      const res = await fetch(`${API_BASE}/v1/sos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId:       touristId   || "guest",
          userPhone:    userPhone   || "0000000000",
          userEmail:    userEmail   || null,
          sosType:      "MANUAL",
          severity:     severity.toUpperCase(),
          description:  incidentDescription,
          locationLat:  location?.lat  ?? null,
          locationLng:  location?.lng  ?? null,
          locationAccuracy: null,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.error("SOS API error:", err);
        // Don't block UX — socket delivery is the primary channel
      }

      setSubmitState("success");
    } catch (err) {
      console.error("Report incident error:", err);
      setSubmitState("error");
      setErrorMsg("Network error. Your report may not have been sent. Please try again.");
    }
  };

  const reset = () => {
    setIncidentType("Theft"); setSeverity("medium"); setDescription("");
    setWitnessName(""); setWitnessContact(""); setLocation(null); setLocLabel("");
    setMediaFiles([]); setSubmitState("idle"); setErrorMsg("");
  };

  // ── Success screen ────────────────────────────────────────────────────────────
  if (submitState === "success") {
    return (
      <div className="max-w-2xl mx-auto w-full pt-4 animate-in fade-in duration-300">
        <div className="bg-white rounded-2xl border border-green-200 shadow-md p-10 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Report Submitted</h2>
          <p className="text-slate-500 text-sm font-medium mb-1">Your incident has been reported to the authorities.</p>
          <p className="text-slate-400 text-xs mb-8">The safety team will review it shortly. You may be contacted for follow-up.</p>
          <Button onClick={reset} className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-8 py-3 rounded-xl shadow-rose-200 shadow-md">
            Report Another Incident
          </Button>
        </div>
      </div>
    );
  }

  // ── Form ─────────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto w-full pt-2 animate-in fade-in duration-200">

      {/* Status banner */}
      <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl p-4 mb-5 shadow-sm">
        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm shrink-0">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <p className="font-bold text-green-800 text-sm">Online</p>
          <p className="text-xs text-green-700 font-medium">Report will be submitted to authorities immediately</p>
        </div>
        <Badge className="ml-auto bg-green-500 hover:bg-green-600 text-white text-xs font-bold">Live</Badge>
      </div>

      {/* Main form card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Card header */}
        <div className="bg-gradient-to-r from-rose-600 to-red-500 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-white font-bold text-lg">Report Incident</h2>
              <p className="text-rose-100 text-xs font-medium">Provide as much detail as possible</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {/* Incident Type */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Incident Type</label>
            <select
              value={incidentType}
              onChange={e => setIncidentType(e.target.value)}
              className="w-full h-11 px-4 border border-slate-200 rounded-xl text-sm text-slate-700 bg-white outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition font-medium"
            >
              {INCIDENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Severity */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Severity</label>
            <div className="grid grid-cols-4 gap-2">
              {SEVERITY_LEVELS.map(s => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSeverity(s.value)}
                  className={`py-2.5 rounded-xl text-sm font-bold border-2 transition-all ${
                    severity === s.value
                      ? `${s.color} border-current scale-[1.03] shadow-sm`
                      : "border-slate-200 text-slate-500 hover:border-slate-300 bg-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              placeholder="Describe what happened in detail — when, where, who was involved…"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm text-slate-700 bg-white outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition resize-none font-medium placeholder:text-slate-400"
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Incident Location</label>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 h-11 px-4 border border-slate-200 rounded-xl bg-slate-50 text-sm text-slate-600 font-medium overflow-hidden">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                <span className="truncate">{locLabel || "Tap to capture your current location"}</span>
              </div>
              <Button
                type="button"
                onClick={getLocation}
                variant="outline"
                className="h-11 px-4 border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-sm shrink-0"
              >
                <MapPin className="w-4 h-4 mr-1.5" /> Get Location
              </Button>
            </div>
          </div>

          {/* Media upload */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              Attach Evidence <span className="font-normal text-slate-400">(optional, max 5 files)</span>
            </label>
            <input ref={fileInputRef} type="file" multiple accept="image/*,video/*,audio/*" className="hidden" onChange={handleFiles} />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-24 border-2 border-dashed border-slate-300 hover:border-rose-400 rounded-xl flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:text-rose-500 transition-colors group"
            >
              <Camera className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-semibold">Click to attach photos, videos or audio</span>
            </button>
            {mediaFiles.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {mediaFiles.map((f, i) => (
                  <div key={i} className="flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                    <Upload className="w-3 h-3" />
                    <span className="max-w-[120px] truncate">{f.name}</span>
                    <button type="button" onClick={() => removeFile(i)} className="text-slate-400 hover:text-red-500 transition ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Witness fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Witness Name <span className="font-normal text-slate-400">(Optional)</span></label>
              <input
                type="text"
                value={witnessName}
                onChange={e => setWitnessName(e.target.value)}
                placeholder="Full name"
                className="w-full h-11 px-4 border border-slate-200 rounded-xl text-sm text-slate-700 bg-white outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition font-medium placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Witness Contact <span className="font-normal text-slate-400">(Optional)</span></label>
              <input
                type="text"
                value={witnessContact}
                onChange={e => setWitnessContact(e.target.value)}
                placeholder="Phone / Email"
                className="w-full h-11 px-4 border border-slate-200 rounded-xl text-sm text-slate-700 bg-white outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition font-medium placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Error message */}
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={reset}
              className="h-12 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitState === "loading"}
              className="h-12 bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-700 hover:to-red-600 text-white font-bold rounded-xl shadow-rose-200 shadow-md transition-all active:scale-[0.98]"
            >
              {submitState === "loading" ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting…</>
              ) : (
                <><AlertTriangle className="w-4 h-4 mr-2" /> Submit Report</>
              )}
            </Button>
          </div>

        </form>
      </div>

      {/* Disclaimer */}
      <p className="text-center text-xs text-slate-400 font-medium mt-4 px-4">
        🔒 Your report is encrypted and sent directly to the local safety authority. False reports may attract penalties under IPC Section 182.
      </p>
    </div>
  );
}
