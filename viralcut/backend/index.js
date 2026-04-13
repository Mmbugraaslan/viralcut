import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
  : ["http://localhost:5173"];

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes("*")) cb(null, true);
    else cb(new Error("Not allowed by CORS"));
  }
}));
app.use(express.json());

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Multer config
const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
  fileFilter: (req, file, cb) => {
    const allowed = ["video/mp4", "video/quicktime", "video/webm", "video/x-msvideo", "video/mpeg"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only video files are allowed"));
  },
});

// Serve uploaded files
app.use("/uploads", express.static(UPLOADS_DIR));

// ─── Meme database ────────────────────────────────────────────────────────────
const MEMES = {
  funny: [
    { id: "m1", name: "This Is Fine", emoji: "🔥", color: "#FF6B35", tag: "funny" },
    { id: "m2", name: "Surprised Pikachu", emoji: "😱", color: "#FFD700", tag: "funny" },
    { id: "m3", name: "Drake Approves", emoji: "👉", color: "#8B5CF6", tag: "funny" },
    { id: "m4", name: "Stonks", emoji: "📈", color: "#10B981", tag: "funny" },
  ],
  hype: [
    { id: "m5", name: "LET'S GOOO", emoji: "🚀", color: "#EF4444", tag: "hype" },
    { id: "m6", name: "GigaChad", emoji: "💪", color: "#F97316", tag: "hype" },
    { id: "m7", name: "No Cap", emoji: "🔥", color: "#EC4899", tag: "hype" },
  ],
  boring: [
    { id: "m8", name: "Zzz...", emoji: "😴", color: "#6B7280", tag: "boring" },
    { id: "m9", name: "Skill Issue", emoji: "💀", color: "#374151", tag: "boring" },
  ],
  normal: [
    { id: "m10", name: "Big Brain", emoji: "🧠", color: "#3B82F6", tag: "normal" },
    { id: "m11", name: "POV", emoji: "👀", color: "#06B6D4", tag: "normal" },
  ],
};

const FAKE_SUBTITLES = [
  "wait for it...",
  "this is actually crazy",
  "no way this just happened",
  "POV: you're watching this",
  "trust the process",
  "bro really said that 💀",
  "the plot twist:",
  "fr fr no cap",
  "okay but hear me out",
  "this changed my life",
  "not the algorithm recommending this",
  "she said what?!",
];

// ─── Helper functions ─────────────────────────────────────────────────────────
function generateScenes(durationSeconds, niche = "vlog") {
  const scenes = [];
  const emotions = ["normal", "funny", "hype", "boring", "funny", "hype", "normal"];
  const minDur = 3, maxDur = 8;
  let time = 0;
  let idx = 0;

  while (time < durationSeconds) {
    const remaining = durationSeconds - time;
    const dur = Math.min(minDur + Math.random() * (maxDur - minDur), remaining);
    const emotion = emotions[idx % emotions.length];

    scenes.push({
      id: uuidv4(),
      start: parseFloat(time.toFixed(2)),
      end: parseFloat((time + dur).toFixed(2)),
      emotion,
      label: `Scene ${idx + 1}`,
      energyLevel: Math.round(Math.random() * 100),
      hasSpeech: Math.random() > 0.3,
      isSilent: Math.random() < 0.15,
    });

    time += dur;
    idx++;
  }
  return scenes;
}

function pickMeme(emotion) {
  const pool = MEMES[emotion] || MEMES.normal;
  return pool[Math.floor(Math.random() * pool.length)];
}

function generateSubtitles(scenes) {
  return scenes
    .filter((s) => s.hasSpeech && !s.isSilent)
    .map((scene, i) => ({
      id: uuidv4(),
      start: scene.start + 0.3,
      end: scene.end - 0.3,
      text: FAKE_SUBTITLES[i % FAKE_SUBTITLES.length],
      keywords: [FAKE_SUBTITLES[i % FAKE_SUBTITLES.length].split(" ").pop()],
      sceneId: scene.id,
    }));
}

function calcViralScore(scenes) {
  const hyped = scenes.filter((s) => s.emotion === "hype").length;
  const funny = scenes.filter((s) => s.emotion === "funny").length;
  const silent = scenes.filter((s) => s.isSilent).length;
  const base = 40 + (hyped * 8) + (funny * 6) - (silent * 5);
  return Math.min(99, Math.max(20, base));
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// POST /api/upload
app.post("/api/upload", upload.single("video"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const videoId = uuidv4();
  const meta = {
    videoId,
    filename: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size,
    mimetype: req.file.mimetype,
    url: `http://localhost:3001/uploads/${req.file.filename}`,
    uploadedAt: new Date().toISOString(),
    // Simulated duration: real apps would use ffprobe
    duration: 30 + Math.random() * 60,
  };

  // Save metadata
  const metaPath = path.join(UPLOADS_DIR, `${videoId}.json`);
  fs.writeFileSync(metaPath, JSON.stringify(meta));

  res.json({ success: true, ...meta });
});

// POST /api/analyze
app.post("/api/analyze", async (req, res) => {
  const { videoId, niche = "vlog" } = req.body;
  if (!videoId) return res.status(400).json({ error: "videoId required" });

  // Simulate AI processing delay
  await new Promise((r) => setTimeout(r, 2500));

  const metaPath = path.join(UPLOADS_DIR, `${videoId}.json`);
  if (!fs.existsSync(metaPath)) return res.status(404).json({ error: "Video not found" });

  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  const scenes = generateScenes(meta.duration, niche);
  const subtitles = generateSubtitles(scenes);
  const viralScore = calcViralScore(scenes);

  const analysis = {
    videoId,
    niche,
    duration: meta.duration,
    scenes,
    subtitles,
    viralScore,
    dominantEmotion: ["funny", "hype"][Math.floor(Math.random() * 2)],
    totalScenes: scenes.length,
    silentParts: scenes.filter((s) => s.isSilent).length,
    analysisVersion: "1.0.0",
  };

  // Cache analysis
  const analysisPath = path.join(UPLOADS_DIR, `${videoId}_analysis.json`);
  fs.writeFileSync(analysisPath, JSON.stringify(analysis));

  res.json({ success: true, ...analysis });
});

// POST /api/auto-edit
app.post("/api/auto-edit", async (req, res) => {
  const { videoId, niche = "vlog", hookText = "" } = req.body;
  if (!videoId) return res.status(400).json({ error: "videoId required" });

  await new Promise((r) => setTimeout(r, 3500));

  const analysisPath = path.join(UPLOADS_DIR, `${videoId}_analysis.json`);
  if (!fs.existsSync(analysisPath)) return res.status(404).json({ error: "Run analysis first" });

  const analysis = JSON.parse(fs.readFileSync(analysisPath, "utf8"));
  const { scenes, subtitles } = analysis;

  // Build edited timeline
  const timeline = [];
  let outTime = 0;

  // Optional hook text card
  if (hookText) {
    timeline.push({
      type: "hook",
      id: uuidv4(),
      start: outTime,
      end: outTime + 2,
      text: hookText,
      color: "#EF4444",
    });
    outTime += 2;
  }

  for (const scene of scenes) {
    const dur = scene.end - scene.start;

    // Skip silent parts
    if (scene.isSilent) continue;

    const entry = {
      type: "video",
      id: uuidv4(),
      sceneId: scene.id,
      originalStart: scene.start,
      originalEnd: scene.end,
      start: outTime,
      end: outTime + dur,
      emotion: scene.emotion,
      effect: scene.emotion === "hype" ? "zoom" : scene.emotion === "funny" ? "shake" : "none",
      energyLevel: scene.energyLevel,
    };
    timeline.push(entry);
    outTime += dur;

    // Insert meme after funny/hype scenes
    if (scene.emotion === "funny" || scene.emotion === "hype") {
      const meme = pickMeme(scene.emotion);
      timeline.push({
        type: "meme",
        id: uuidv4(),
        start: outTime,
        end: outTime + 1.5,
        meme,
        transition: "flash",
      });
      outTime += 1.5;
    }
  }

  // Attach subtitles to timeline entries
  const timedSubtitles = subtitles.map((sub) => {
    const scene = scenes.find((s) => s.id === sub.sceneId);
    const tlEntry = timeline.find((t) => t.sceneId === sub.sceneId);
    if (!scene || !tlEntry) return null;
    const offset = sub.start - scene.start;
    return {
      ...sub,
      start: tlEntry.start + offset,
      end: tlEntry.start + (sub.end - scene.start),
    };
  }).filter(Boolean);

  const editResult = {
    videoId,
    niche,
    timeline,
    subtitles: timedSubtitles,
    totalDuration: outTime,
    cuts: scenes.filter((s) => s.isSilent).length,
    memesInserted: timeline.filter((t) => t.type === "meme").length,
    zoomEffects: timeline.filter((t) => t.effect === "zoom").length,
    viralScore: analysis.viralScore,
    editedAt: new Date().toISOString(),
  };

  const editPath = path.join(UPLOADS_DIR, `${videoId}_edit.json`);
  fs.writeFileSync(editPath, JSON.stringify(editResult));

  res.json({ success: true, ...editResult });
});

// POST /api/export
app.post("/api/export", async (req, res) => {
  const { videoId } = req.body;
  if (!videoId) return res.status(400).json({ error: "videoId required" });

  await new Promise((r) => setTimeout(r, 2000));

  const editPath = path.join(UPLOADS_DIR, `${videoId}_edit.json`);
  if (!fs.existsSync(editPath)) return res.status(404).json({ error: "Edit not found" });

  const edit = JSON.parse(fs.readFileSync(editPath, "utf8"));

  // In a real app: ffmpeg would compose the video here
  // For MVP, return a summary report
  res.json({
    success: true,
    message: "Export complete (simulation)",
    filename: `viralcut_${videoId.slice(0, 8)}_edited.mp4`,
    stats: {
      originalDuration: edit.timeline.reduce((a, t) => a + (t.end - t.start), 0),
      editedDuration: edit.totalDuration,
      cuts: edit.cuts,
      memesInserted: edit.memesInserted,
      viralScore: edit.viralScore,
    },
    downloadUrl: `http://localhost:3001/uploads/${videoId}_preview.txt`,
  });
});

// GET /api/health
app.get("/api/health", (req, res) => res.json({ status: "ok", version: "1.0.0" }));

app.listen(PORT, () => {
  console.log(`\n🎬 ViralCut Backend running on http://localhost:${PORT}\n`);
});
