import { useRef, useState, useCallback } from "react";
import { Upload, Film, X, Zap, Settings2 } from "lucide-react";
import { useStore } from "../store";
import { uploadVideo, analyzeVideo, autoEdit } from "../lib/api";

const NICHES = ["vlog", "gaming", "podcast", "shorts", "tutorial", "reaction"];

export default function UploadPanel() {
  const { state, dispatch } = useStore();
  const { stage, uploadProgress, video, niche, hookText, analysis } = state;
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(async (file) => {
    if (!file || !file.type.startsWith("video/")) {
      dispatch({ type: "SET_ERROR", payload: "Please upload a video file." });
      return;
    }
    dispatch({ type: "SET_ERROR", payload: null });
    dispatch({ type: "SET_STAGE", payload: "uploading" });

    try {
      const result = await uploadVideo(file, (pct) =>
        dispatch({ type: "SET_UPLOAD_PROGRESS", payload: pct })
      );
      dispatch({ type: "SET_VIDEO", payload: result });
      dispatch({ type: "SET_STAGE", payload: "analyzing" });

      const analysisResult = await analyzeVideo(result.videoId, niche);
      dispatch({ type: "SET_ANALYSIS", payload: analysisResult });
      dispatch({ type: "SET_STAGE", payload: "analyzed" });
    } catch (e) {
      dispatch({ type: "SET_ERROR", payload: e.message });
      dispatch({ type: "SET_STAGE", payload: "idle" });
    }
  }, [dispatch, niche]);

  const handleAutoEdit = async () => {
    if (!video || !analysis) return;
    dispatch({ type: "SET_STAGE", payload: "editing" });
    dispatch({ type: "SET_ERROR", payload: null });
    try {
      const result = await autoEdit(video.videoId, niche, hookText);
      dispatch({ type: "SET_EDIT_RESULT", payload: result });
      dispatch({ type: "SET_STAGE", payload: "done" });
    } catch (e) {
      dispatch({ type: "SET_ERROR", payload: e.message });
      dispatch({ type: "SET_STAGE", payload: "analyzed" });
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const isProcessing = ["uploading", "analyzing", "editing"].includes(stage);

  const stageLabel = {
    uploading: `Uploading… ${uploadProgress}%`,
    analyzing: "AI analyzing video…",
    editing: "Auto-editing…",
  }[stage];

  return (
    <div
      style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border)" }}
      className="flex flex-col h-full w-72 flex-shrink-0"
    >
      {/* Header */}
      <div style={{ borderBottom: "1px solid var(--border)", padding: "18px 20px" }} className="flex items-center gap-2">
        <div
          style={{ background: "var(--accent)", borderRadius: 6, padding: "4px 6px" }}
          className="flex items-center"
        >
          <Film size={14} style={{ color: "#000" }} />
        </div>
        <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.02em" }}>ViralCut</span>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 10,
            fontFamily: "JetBrains Mono, monospace",
            color: "var(--accent)",
            background: "var(--accent-dim)",
            padding: "2px 7px",
            borderRadius: 4,
            border: "1px solid var(--accent-glow)",
          }}
        >
          AI
        </span>
      </div>

      <div className="flex-1 overflow-y-auto" style={{ padding: "16px" }}>
        {/* Niche selector */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
            <Settings2 size={10} style={{ display: "inline", marginRight: 4 }} />
            Niche Mode
          </label>
          <select
            value={niche}
            onChange={(e) => dispatch({ type: "SET_NICHE", payload: e.target.value })}
            disabled={isProcessing}
            style={{
              width: "100%",
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
              borderRadius: 8,
              padding: "8px 12px",
              fontSize: 13,
              fontFamily: "Syne, sans-serif",
              outline: "none",
              cursor: "pointer",
            }}
          >
            {NICHES.map((n) => (
              <option key={n} value={n} style={{ background: "var(--bg-card)" }}>
                {n.charAt(0).toUpperCase() + n.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Hook text */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
            Hook Text (optional)
          </label>
          <input
            value={hookText}
            onChange={(e) => dispatch({ type: "SET_HOOK_TEXT", payload: e.target.value })}
            disabled={isProcessing}
            placeholder="Wait for it... 👀"
            style={{
              width: "100%",
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
              borderRadius: 8,
              padding: "8px 12px",
              fontSize: 13,
              fontFamily: "Syne, sans-serif",
              outline: "none",
            }}
          />
        </div>

        {/* Drop zone */}
        {!video && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => !isProcessing && fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${dragging ? "var(--accent)" : "var(--border-bright)"}`,
              borderRadius: 12,
              padding: "32px 16px",
              textAlign: "center",
              cursor: isProcessing ? "not-allowed" : "pointer",
              background: dragging ? "var(--accent-dim)" : "var(--bg-card)",
              transition: "all 0.2s",
              marginBottom: 14,
            }}
          >
            <Upload size={28} style={{ margin: "0 auto 10px", color: dragging ? "var(--accent)" : "var(--text-muted)" }} />
            <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 4 }}>
              Drop video here
            </p>
            <p style={{ fontSize: 11, color: "var(--text-muted)" }}>MP4, MOV, WEBM up to 500MB</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              style={{ display: "none" }}
              onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
            />
          </div>
        )}

        {/* Uploaded video info */}
        {video && (
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: 10,
              padding: "12px",
              marginBottom: 14,
              position: "relative",
            }}
            className="animate-fade-up"
          >
            <div className="flex items-center gap-2">
              <Film size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {video.originalName}
                </p>
                <p style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace" }}>
                  {(video.size / 1024 / 1024).toFixed(1)} MB · {Math.round(video.duration)}s
                </p>
              </div>
              {!isProcessing && (
                <button
                  onClick={() => dispatch({ type: "RESET" })}
                  style={{ marginLeft: "auto", color: "var(--text-muted)", flexShrink: 0 }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Upload progress */}
            {stage === "uploading" && (
              <div style={{ marginTop: 10 }}>
                <div style={{ height: 3, background: "var(--border)", borderRadius: 2, overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${uploadProgress}%`,
                      background: "var(--accent)",
                      borderRadius: 2,
                      transition: "width 0.2s",
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Processing status */}
        {isProcessing && (
          <div
            style={{
              background: "var(--accent-dim)",
              border: "1px solid var(--accent-glow)",
              borderRadius: 10,
              padding: "12px",
              marginBottom: 14,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
            className="animate-fade-up"
          >
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: "50%",
                border: "2px solid var(--accent)",
                borderTopColor: "transparent",
                flexShrink: 0,
              }}
              className="animate-spin-slow"
            />
            <p style={{ fontSize: 12, color: "var(--accent)", fontWeight: 600 }}>{stageLabel}</p>
          </div>
        )}

        {/* Analysis stats */}
        {analysis && (
          <div className="animate-fade-up" style={{ marginBottom: 14 }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
              Analysis
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {[
                { label: "Scenes", value: analysis.totalScenes },
                { label: "Silent", value: analysis.silentParts },
                { label: "Duration", value: `${Math.round(analysis.duration)}s` },
                { label: "Emotion", value: analysis.dominantEmotion },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  style={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    padding: "8px 10px",
                  }}
                >
                  <p style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
                  <p style={{ fontSize: 14, fontWeight: 700, marginTop: 2, color: "var(--text-primary)" }}>{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Auto Edit CTA */}
        {(stage === "analyzed" || stage === "done") && (
          <button
            onClick={handleAutoEdit}
            disabled={stage === "done" || isProcessing}
            className={stage !== "done" ? "animate-pulse-glow" : ""}
            style={{
              width: "100%",
              padding: "13px",
              borderRadius: 10,
              border: "none",
              background: stage === "done"
                ? "var(--bg-card)"
                : "linear-gradient(135deg, var(--accent) 0%, #0088cc 100%)",
              color: stage === "done" ? "var(--text-muted)" : "#000",
              fontSize: 14,
              fontWeight: 800,
              fontFamily: "Syne, sans-serif",
              cursor: stage === "done" ? "default" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              letterSpacing: "-0.01em",
              transition: "all 0.2s",
            }}
          >
            <Zap size={16} fill={stage !== "done" ? "#000" : "none"} />
            {stage === "done" ? "Edit Applied ✓" : "Auto Edit"}
          </button>
        )}

        {/* Error */}
        {state.error && (
          <div
            style={{
              background: "rgba(255,59,92,0.1)",
              border: "1px solid var(--red)",
              borderRadius: 8,
              padding: "10px",
              marginTop: 10,
              fontSize: 12,
              color: "var(--red)",
            }}
          >
            {state.error}
          </div>
        )}
      </div>
    </div>
  );
}
