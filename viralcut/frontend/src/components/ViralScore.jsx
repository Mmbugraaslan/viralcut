import { useEffect, useState } from "react";
import { Flame } from "lucide-react";

const SCORE_COLORS = {
  low: "#6B7280",
  mid: "#F97316",
  high: "#00e5a0",
  viral: "#00d4ff",
};

function getColor(score) {
  if (score >= 80) return SCORE_COLORS.viral;
  if (score >= 60) return SCORE_COLORS.high;
  if (score >= 40) return SCORE_COLORS.mid;
  return SCORE_COLORS.low;
}

function getLabel(score) {
  if (score >= 85) return "🔥 VIRAL";
  if (score >= 70) return "🚀 HOT";
  if (score >= 50) return "📈 RISING";
  if (score >= 30) return "😐 AVERAGE";
  return "💤 BORING";
}

export default function ViralScore({ score }) {
  const [displayScore, setDisplayScore] = useState(0);
  const circumference = 2 * Math.PI * 45; // r=45
  const color = getColor(score);

  useEffect(() => {
    let frame;
    let current = 0;
    const step = () => {
      current += Math.ceil((score - current) * 0.1) || 1;
      if (current >= score) { setDisplayScore(score); return; }
      setDisplayScore(current);
      frame = requestAnimationFrame(step);
    };
    const timeout = setTimeout(step, 300);
    return () => { cancelAnimationFrame(frame); clearTimeout(timeout); };
  }, [score]);

  const offset = circumference - (displayScore / 100) * circumference;

  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: "16px",
        display: "flex",
        alignItems: "center",
        gap: 16,
      }}
      className="animate-fade-up"
    >
      <div style={{ position: "relative", width: 80, height: 80, flexShrink: 0 }}>
        <svg width="80" height="80" viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border)" strokeWidth="8" />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.05s, stroke 0.5s", filter: `drop-shadow(0 0 6px ${color}80)` }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ fontSize: 20, fontWeight: 800, color, lineHeight: 1 }}>{displayScore}</span>
        </div>
      </div>

      <div>
        <p style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
          Viral Score
        </p>
        <p style={{ fontSize: 16, fontWeight: 800, color, letterSpacing: "-0.02em" }}>
          {getLabel(score)}
        </p>
        <p style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 3 }}>
          {score >= 70 ? "Post this immediately" : score >= 50 ? "Edit to boost score" : "Needs more energy"}
        </p>
      </div>
    </div>
  );
}
