import { useRef, useEffect, useState, useCallback } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize } from "lucide-react";
import { useStore } from "../store";

const EMOTION_COLORS = {
  funny: "#FFD700",
  hype: "#EF4444",
  normal: "#3B82F6",
  boring: "#6B7280",
};

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function MemeOverlay({ meme }) {
  return (
    <div
      className="animate-meme-pop"
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `${meme.color}22`,
        backdropFilter: "blur(2px)",
        zIndex: 10,
      }}
    >
      <div
        style={{
          background: meme.color,
          borderRadius: 16,
          padding: "20px 32px",
          textAlign: "center",
          boxShadow: `0 0 40px ${meme.color}88`,
        }}
      >
        <div style={{ fontSize: 48, lineHeight: 1 }}>{meme.emoji}</div>
        <div
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: "#fff",
            textShadow: "0 2px 8px rgba(0,0,0,0.5)",
            marginTop: 8,
            letterSpacing: "-0.02em",
          }}
        >
          {meme.name.toUpperCase()}
        </div>
      </div>
    </div>
  );
}

function SubtitleOverlay({ text, keywords = [] }) {
  const parts = text.split(" ").map((word, i) => {
    const isKey = keywords.some((k) => word.toLowerCase().includes(k.toLowerCase()));
    return (
      <span
        key={i}
        style={{
          color: isKey ? "#FFD700" : "#fff",
          fontWeight: isKey ? 800 : 600,
          fontSize: isKey ? "1.1em" : "1em",
        }}
      >
        {word}{" "}
      </span>
    );
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 52,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 20,
        textAlign: "center",
        maxWidth: "80%",
      }}
    >
      <div
        style={{
          display: "inline-block",
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(4px)",
          borderRadius: 8,
          padding: "6px 14px",
          fontSize: 15,
          lineHeight: 1.5,
          letterSpacing: "0.01em",
        }}
      >
        {parts}
      </div>
    </div>
  );
}

function HookOverlay({ text }) {
  return (
    <div
      className="animate-fade-up"
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.7)",
        zIndex: 15,
      }}
    >
      <div
        style={{
          fontSize: "clamp(18px, 4vw, 32px)",
          fontWeight: 800,
          color: "#EF4444",
          textAlign: "center",
          textShadow: "0 0 30px rgba(239,68,68,0.8)",
          padding: "0 24px",
          letterSpacing: "-0.03em",
        }}
      >
        {text}
      </div>
    </div>
  );
}

export default function VideoPlayer() {
  const { state, dispatch } = useStore();
  const { video, editResult, analysis, stage, currentTime, isPlaying } = state;
  const videoRef = useRef(null);
  const animRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [activeOverlay, setActiveOverlay] = useState(null);
  const [activeSub, setActiveSub] = useState(null);
  const [effectClass, setEffectClass] = useState("");

  // Sync time from video element
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => dispatch({ type: "SET_CURRENT_TIME", payload: v.currentTime });
    const onLoaded = () => setDuration(v.duration || 0);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("loadedmetadata", onLoaded);
    return () => { v.removeEventListener("timeupdate", onTime); v.removeEventListener("loadedmetadata", onLoaded); };
  }, [dispatch, video]);

  // Detect active overlays based on editResult timeline
  useEffect(() => {
    if (!editResult) return;
    const { timeline, subtitles } = editResult;

    const tlEntry = timeline.find(
      (t) => currentTime >= t.start && currentTime < t.end
    );

    if (tlEntry?.type === "meme") {
      setActiveOverlay({ type: "meme", meme: tlEntry.meme });
      setEffectClass("");
    } else if (tlEntry?.type === "hook") {
      setActiveOverlay({ type: "hook", text: tlEntry.text });
      setEffectClass("");
    } else if (tlEntry?.type === "video") {
      setActiveOverlay(null);
      setEffectClass(
        tlEntry.effect === "zoom" ? "animate-zoom" :
        tlEntry.effect === "shake" ? "animate-shake" : ""
      );
    } else {
      setActiveOverlay(null);
      setEffectClass("");
    }

    const sub = subtitles?.find((s) => currentTime >= s.start && currentTime < s.end);
    setActiveSub(sub || null);
  }, [currentTime, editResult]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v || !video) return;
    if (isPlaying) { v.pause(); dispatch({ type: "SET_PLAYING", payload: false }); }
    else { v.play(); dispatch({ type: "SET_PLAYING", payload: true }); }
  };

  const seek = (e) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    v.currentTime = pct * duration;
  };

  const isEmpty = !video;
  const showAnalysisOverlay = stage === "analyzing";
  const showEditOverlay = stage === "editing";

  // Get current scene emotion for tint
  let sceneTint = "transparent";
  if (analysis && !editResult) {
    const scene = analysis.scenes?.find((s) => currentTime >= s.start && currentTime < s.end);
    if (scene) sceneTint = `${EMOTION_COLORS[scene.emotion] || "#000"}18`;
  }

  return (
    <div className="flex-1 flex flex-col" style={{ background: "var(--bg-base)", minWidth: 0 }}>
      {/* Player area */}
      <div
        className="flex-1 flex items-center justify-center"
        style={{ position: "relative", overflow: "hidden", background: "#000" }}
      >
        {isEmpty ? (
          <div style={{ textAlign: "center", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 64, marginBottom: 16, opacity: 0.3 }}>🎬</div>
            <p style={{ fontSize: 16, fontWeight: 600, color: "var(--text-secondary)" }}>Upload a video to get started</p>
            <p style={{ fontSize: 13, marginTop: 6 }}>Drop a file in the left panel</p>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              src={video.url}
              className={effectClass}
              muted={muted}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
                display: "block",
                transition: "filter 0.3s",
              }}
              onEnded={() => dispatch({ type: "SET_PLAYING", payload: false })}
            />

            {/* Emotion tint */}
            {sceneTint !== "transparent" && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: sceneTint,
                  pointerEvents: "none",
                  transition: "background 0.5s",
                }}
              />
            )}

            {/* Overlays */}
            {activeOverlay?.type === "meme" && <MemeOverlay meme={activeOverlay.meme} />}
            {activeOverlay?.type === "hook" && <HookOverlay text={activeOverlay.text} />}
            {activeSub && <SubtitleOverlay text={activeSub.text} keywords={activeSub.keywords} />}

            {/* Processing overlays */}
            {(showAnalysisOverlay || showEditOverlay) && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "rgba(8,11,16,0.85)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 16,
                  zIndex: 30,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    border: "3px solid var(--accent)",
                    borderTopColor: "transparent",
                  }}
                  className="animate-spin-slow"
                />
                <p style={{ fontSize: 15, fontWeight: 600, color: "var(--accent)" }}>
                  {showAnalysisOverlay ? "🧠 AI Analyzing…" : "✂️ Auto-Editing…"}
                </p>
                <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {showAnalysisOverlay ? "Detecting emotions & scenes" : "Cutting silences · Adding memes · Writing captions"}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Controls */}
      {video && (
        <div
          style={{
            background: "var(--bg-surface)",
            borderTop: "1px solid var(--border)",
            padding: "10px 16px",
          }}
        >
          {/* Seek bar */}
          <div
            onClick={seek}
            style={{
              height: 4,
              background: "var(--border)",
              borderRadius: 2,
              cursor: "pointer",
              marginBottom: 10,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                background: "var(--accent)",
                borderRadius: 2,
                transition: "width 0.1s",
              }}
            />
            {/* Scene markers */}
            {analysis?.scenes?.map((scene) => (
              <div
                key={scene.id}
                title={`${scene.emotion} (${scene.start.toFixed(1)}s)`}
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: `${(scene.start / (duration || 1)) * 100}%`,
                  width: 2,
                  background: EMOTION_COLORS[scene.emotion] || "#fff",
                  opacity: 0.6,
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: "var(--accent)",
                border: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              {isPlaying
                ? <Pause size={15} fill="#000" color="#000" />
                : <Play size={15} fill="#000" color="#000" />}
            </button>

            <button
              onClick={() => { setMuted(!muted); if (videoRef.current) videoRef.current.muted = !muted; }}
              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 4 }}
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            <span
              style={{ fontSize: 12, color: "var(--text-secondary)", fontFamily: "JetBrains Mono, monospace" }}
            >
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            {editResult && (
              <div
                style={{
                  marginLeft: "auto",
                  fontSize: 11,
                  color: "var(--green)",
                  background: "rgba(0,229,160,0.1)",
                  border: "1px solid rgba(0,229,160,0.3)",
                  borderRadius: 6,
                  padding: "3px 10px",
                  fontWeight: 600,
                }}
              >
                ✓ EDITED
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
