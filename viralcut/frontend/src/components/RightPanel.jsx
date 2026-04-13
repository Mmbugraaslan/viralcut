import { useState } from "react";
import { Scissors, Smile, MessageSquare, Download, ChevronRight, Sparkles } from "lucide-react";
import { useStore } from "../store";
import { exportVideo } from "../lib/api";
import ViralScore from "./ViralScore";

const EMOTION_COLORS = {
  funny: "#FFD700",
  hype: "#EF4444",
  normal: "#3B82F6",
  boring: "#6B7280",
};

const EMOTION_EMOJIS = { funny: "😂", hype: "🔥", normal: "💡", boring: "😴" };

function SceneCard({ scene, isActive, onClick }) {
  const dur = (scene.end - scene.start).toFixed(1);
  const color = EMOTION_COLORS[scene.emotion] || "#fff";

  return (
    <div
      onClick={onClick}
      style={{
        background: isActive ? "var(--bg-elevated)" : "var(--bg-card)",
        border: `1px solid ${isActive ? color : "var(--border)"}`,
        borderRadius: 8,
        padding: "8px 10px",
        cursor: "pointer",
        transition: "all 0.15s",
        marginBottom: 5,
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div style={{ width: 4, height: 28, borderRadius: 2, background: color, flexShrink: 0 }} />
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 12, fontWeight: 600 }}>{scene.label}</span>
          <span style={{ fontSize: 10, fontFamily: "JetBrains Mono", color: "var(--text-muted)" }}>{dur}s</span>
        </div>
        <div className="flex items-center gap-3 mt-1">
          <span style={{ fontSize: 11, color }}>
            {EMOTION_EMOJIS[scene.emotion]} {scene.emotion}
          </span>
          {scene.isSilent && (
            <span style={{ fontSize: 10, color: "var(--text-muted)", background: "var(--bg-elevated)", padding: "1px 5px", borderRadius: 3 }}>
              silent
            </span>
          )}
          <div style={{ marginLeft: "auto", height: 4, width: 40, background: "var(--border)", borderRadius: 2, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${scene.energyLevel}%`, background: color, borderRadius: 2 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function TimelineEntry({ entry, subtitles }) {
  const sub = subtitles?.find((s) => s.sceneId === entry.sceneId);
  const dur = (entry.end - entry.start).toFixed(1);

  if (entry.type === "hook") {
    return (
      <div
        style={{
          background: "rgba(239,68,68,0.1)",
          border: "1px solid #EF4444",
          borderRadius: 6,
          padding: "6px 10px",
          marginBottom: 4,
          fontSize: 11,
          color: "#EF4444",
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <span>🎯</span> HOOK: {entry.text} · {dur}s
      </div>
    );
  }

  if (entry.type === "meme") {
    return (
      <div
        style={{
          background: `${entry.meme.color}18`,
          border: `1px solid ${entry.meme.color}60`,
          borderRadius: 6,
          padding: "6px 10px",
          marginBottom: 4,
          fontSize: 11,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <span>{entry.meme.emoji}</span>
        <span style={{ color: entry.meme.color, fontWeight: 700 }}>{entry.meme.name}</span>
        <span style={{ marginLeft: "auto", color: "var(--text-muted)", fontFamily: "JetBrains Mono" }}>{dur}s</span>
      </div>
    );
  }

  const color = EMOTION_COLORS[entry.emotion] || "#fff";
  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: 6,
        padding: "6px 10px",
        marginBottom: 4,
        fontSize: 11,
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div style={{ width: 3, height: 20, background: color, borderRadius: 2, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="flex items-center justify-between">
          <span style={{ color: "var(--text-secondary)" }}>{EMOTION_EMOJIS[entry.emotion]} clip</span>
          <span style={{ fontFamily: "JetBrains Mono", color: "var(--text-muted)" }}>{dur}s</span>
        </div>
        {entry.effect !== "none" && (
          <span style={{ color, fontSize: 10 }}>⚡ {entry.effect}</span>
        )}
        {sub && (
          <p style={{ color: "var(--text-muted)", fontSize: 10, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }}>
            💬 "{sub.text}"
          </p>
        )}
      </div>
    </div>
  );
}

export default function RightPanel() {
  const { state, dispatch } = useStore();
  const { analysis, editResult, stage } = state;
  const [tab, setTab] = useState("scenes");
  const [exporting, setExporting] = useState(false);
  const [exportDone, setExportDone] = useState(null);

  const handleExport = async () => {
    if (!state.video || !editResult) return;
    setExporting(true);
    try {
      const result = await exportVideo(state.video.videoId);
      setExportDone(result);
    } catch (e) {
      // ignore
    } finally {
      setExporting(false);
    }
  };

  const TABS = [
    { id: "scenes", label: "Scenes", icon: <Smile size={13} /> },
    { id: "timeline", label: "Timeline", icon: <Scissors size={13} /> },
    { id: "subs", label: "Captions", icon: <MessageSquare size={13} /> },
  ];

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        borderLeft: "1px solid var(--border)",
        width: 300,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      {/* Viral score */}
      {(analysis || editResult) && (
        <div style={{ padding: "14px 14px 0" }}>
          <ViralScore score={editResult?.viralScore || analysis?.viralScore || 0} />
        </div>
      )}

      {/* Stats row */}
      {editResult && (
        <div
          style={{ padding: "10px 14px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}
          className="animate-fade-up"
        >
          {[
            { label: "Cuts", value: editResult.cuts, color: "var(--red)" },
            { label: "Memes", value: editResult.memesInserted, color: "var(--yellow)" },
            { label: "Zooms", value: editResult.zoomEffects, color: "var(--accent)" },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "6px 8px",
                textAlign: "center",
              }}
            >
              <p style={{ fontSize: 16, fontWeight: 800, color }}>{value}</p>
              <p style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      {analysis && (
        <div
          style={{
            display: "flex",
            padding: "0 14px",
            gap: 4,
            borderBottom: "1px solid var(--border)",
            paddingBottom: 0,
          }}
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                padding: "8px 4px",
                background: "none",
                border: "none",
                borderBottom: tab === t.id ? "2px solid var(--accent)" : "2px solid transparent",
                color: tab === t.id ? "var(--accent)" : "var(--text-muted)",
                fontSize: 11,
                fontWeight: 600,
                fontFamily: "Syne, sans-serif",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                transition: "color 0.15s",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              {t.icon}{t.label}
            </button>
          ))}
        </div>
      )}

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto" style={{ padding: "12px 14px" }}>
        {!analysis && stage === "idle" && (
          <div style={{ textAlign: "center", paddingTop: 48, color: "var(--text-muted)" }}>
            <Sparkles size={32} style={{ margin: "0 auto 12px", opacity: 0.3 }} />
            <p style={{ fontSize: 13 }}>Upload a video to see AI analysis</p>
          </div>
        )}

        {tab === "scenes" && analysis?.scenes?.map((scene) => (
          <SceneCard
            key={scene.id}
            scene={scene}
            isActive={state.selectedScene === scene.id}
            onClick={() => {
              dispatch({ type: "SET_SELECTED_SCENE", payload: scene.id });
              dispatch({ type: "SET_CURRENT_TIME", payload: scene.start });
              if (document.querySelector("video")) {
                document.querySelector("video").currentTime = scene.start;
              }
            }}
          />
        ))}

        {tab === "timeline" && (
          editResult ? (
            editResult.timeline.map((entry) => (
              <TimelineEntry key={entry.id} entry={entry} subtitles={editResult.subtitles} />
            ))
          ) : (
            <p style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center", paddingTop: 24 }}>
              Run Auto Edit to see timeline
            </p>
          )
        )}

        {tab === "subs" && (
          editResult?.subtitles?.length ? (
            editResult.subtitles.map((sub) => (
              <div
                key={sub.id}
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  padding: "8px 10px",
                  marginBottom: 5,
                  cursor: "pointer",
                }}
                onClick={() => {
                  dispatch({ type: "SET_CURRENT_TIME", payload: sub.start });
                  if (document.querySelector("video")) document.querySelector("video").currentTime = sub.start;
                }}
              >
                <div className="flex items-center justify-between" style={{ marginBottom: 3 }}>
                  <span style={{ fontSize: 10, color: "var(--accent)", fontFamily: "JetBrains Mono" }}>
                    {sub.start.toFixed(1)}s — {sub.end.toFixed(1)}s
                  </span>
                </div>
                <p style={{ fontSize: 12, color: "var(--text-primary)" }}>"{sub.text}"</p>
              </div>
            ))
          ) : analysis?.subtitles?.length ? (
            analysis.subtitles.map((sub) => (
              <div
                key={sub.id}
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  padding: "8px 10px",
                  marginBottom: 5,
                }}
              >
                <p style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "JetBrains Mono", marginBottom: 2 }}>
                  {sub.start.toFixed(1)}s
                </p>
                <p style={{ fontSize: 12 }}>"{sub.text}"</p>
              </div>
            ))
          ) : (
            <p style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center", paddingTop: 24 }}>
              No captions yet
            </p>
          )
        )}
      </div>

      {/* Export button */}
      {editResult && (
        <div style={{ padding: "12px 14px", borderTop: "1px solid var(--border)" }}>
          {exportDone ? (
            <div
              className="animate-fade-up"
              style={{
                background: "rgba(0,229,160,0.1)",
                border: "1px solid var(--green)",
                borderRadius: 10,
                padding: "12px",
                textAlign: "center",
              }}
            >
              <p style={{ fontSize: 13, fontWeight: 700, color: "var(--green)", marginBottom: 4 }}>
                ✓ Export Complete
              </p>
              <p style={{ fontSize: 11, color: "var(--text-muted)" }}>
                {exportDone.filename}
              </p>
              <p style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 4 }}>
                Score: {exportDone.stats.viralScore} · {editResult.memesInserted} memes · {editResult.cuts} cuts
              </p>
            </div>
          ) : (
            <button
              onClick={handleExport}
              disabled={exporting}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: 10,
                border: "1px solid var(--green)",
                background: "rgba(0,229,160,0.1)",
                color: "var(--green)",
                fontSize: 13,
                fontWeight: 700,
                fontFamily: "Syne, sans-serif",
                cursor: exporting ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                opacity: exporting ? 0.7 : 1,
                transition: "all 0.2s",
              }}
            >
              {exporting ? (
                <>
                  <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid var(--green)", borderTopColor: "transparent" }} className="animate-spin-slow" />
                  Exporting…
                </>
              ) : (
                <>
                  <Download size={15} />
                  Export Video
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
