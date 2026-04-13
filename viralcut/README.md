# 🎬 ViralCut — AI Video Editing Platform

> Upload a video → AI analyzes → auto-edits → adds memes, subtitles → exports viral-ready content.

![ViralCut Screenshot](https://placehold.co/1200x600/080b10/00d4ff?text=ViralCut+AI+Video+Editor)

---

## 🚀 Quick Start (60 seconds)

```bash
# 1. Clone / unzip the project
cd viralcut

# 2. Run the start script (installs deps + launches both servers)
bash start.sh

# 3. Open your browser
open http://localhost:5173
```

That's it. No Docker, no environment variables needed for the MVP.

---

## 📁 Project Structure

```
viralcut/
├── start.sh                  # One-command launcher
├── package.json              # Root scripts
│
├── backend/                  # Node.js + Express API
│   ├── index.js              # Main server (all routes)
│   ├── uploads/              # Temp video storage (auto-created)
│   └── package.json
│
└── frontend/                 # React + Vite + Tailwind
    ├── src/
    │   ├── App.jsx           # Root layout
    │   ├── main.jsx          # Entry point
    │   ├── index.css         # Global styles + animations
    │   ├── lib/
    │   │   └── api.js        # All API calls
    │   ├── store/
    │   │   └── index.jsx     # Global state (useReducer)
    │   └── components/
    │       ├── UploadPanel.jsx    # Left: upload + controls
    │       ├── VideoPlayer.jsx    # Center: player + overlays
    │       ├── RightPanel.jsx     # Right: timeline + export
    │       └── ViralScore.jsx     # Animated score ring
    ├── vite.config.js
    └── package.json
```

---

## 🛠️ Manual Setup (step by step)

### Prerequisites
- **Node.js 18+** — [nodejs.org](https://nodejs.org)

### Backend
```bash
cd backend
npm install
node index.js          # Starts on http://localhost:3001
# or for auto-reload:
node --watch index.js
```

### Frontend
```bash
cd frontend
npm install
npm run dev            # Starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🎯 Features & How to Use

### 1. Upload a Video
- Drag & drop **any video file** (MP4, MOV, WebM, AVI) onto the left panel
- Or click the drop zone to browse
- Watch the progress bar fill up
- Supported: up to **500MB**

### 2. Configure (optional)
Before uploading, set:
- **Niche Mode** — Vlog / Gaming / Podcast / Shorts / Tutorial / Reaction  
  Affects scene energy scoring and meme selection
- **Hook Text** — A punchy opener added to the start of your edit  
  e.g. `"Wait for it... 👀"` or `"This changed everything 🔥"`

### 3. AI Analysis (automatic after upload)
After upload, the AI engine runs scene segmentation:
- Splits video into scenes (3–8 seconds each)
- Tags each scene: `funny` 😂 / `hype` 🔥 / `normal` 💡 / `boring` 😴
- Detects silent segments for cutting
- Generates fake captions simulating speech-to-text
- Calculates a **Viral Score** (0–99)

Results appear in the right panel → **Scenes** tab.

### 4. Auto Edit ⚡
Click the glowing **Auto Edit** button in the left panel:
- **Silent cuts** — removes all silent/dead scenes
- **Zoom effects** — added to hype scenes
- **Shake effects** — added to funny scenes  
- **Meme insertions** — 1.5s meme card auto-inserted after funny/hype scenes
- **Hook card** — if you set Hook Text, it appears as the first 2 seconds
- **Captions** — overlaid at the bottom of each speech scene

Switch to the **Timeline** tab to see every edit entry.

### 5. Preview
- Hit ▶ Play in the center player
- Watch meme cards flash in between scenes
- See captions animate at the bottom
- Colored scene markers on the seek bar show emotion zones

### 6. Export
Click **Export Video** in the bottom of the right panel.  
The backend simulates the export pipeline and returns stats:
- Final duration, cuts made, memes inserted, viral score

> **Note:** In this MVP, export is simulated. For real video rendering, integrate [FFmpeg](https://ffmpeg.org/) — see the [Extending](#extending) section below.

---

## 🔌 API Reference

All endpoints run on `http://localhost:3001`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/upload` | Upload video file (multipart/form-data, field: `video`) |
| `POST` | `/api/analyze` | Run AI analysis `{ videoId, niche }` |
| `POST` | `/api/auto-edit` | Generate edit timeline `{ videoId, niche, hookText }` |
| `POST` | `/api/export` | Simulate export `{ videoId }` |
| `GET`  | `/api/health` | Health check |
| `GET`  | `/uploads/:file` | Serve uploaded files |

### Example: Full flow
```js
// 1. Upload
const form = new FormData();
form.append("video", file);
const { videoId, url } = await fetch("/api/upload", { method: "POST", body: form }).then(r=>r.json());

// 2. Analyze
const { scenes, viralScore } = await fetch("/api/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ videoId, niche: "gaming" })
}).then(r=>r.json());

// 3. Auto-edit
const { timeline, subtitles } = await fetch("/api/auto-edit", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ videoId, niche: "gaming", hookText: "no way 😳" })
}).then(r=>r.json());

// 4. Export
const result = await fetch("/api/export", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ videoId })
}).then(r=>r.json());
```

---

## 🧠 AI Analysis Response Shape

```json
{
  "videoId": "uuid",
  "duration": 45.3,
  "scenes": [
    {
      "id": "uuid",
      "start": 0,
      "end": 5.2,
      "emotion": "funny",
      "label": "Scene 1",
      "energyLevel": 78,
      "hasSpeech": true,
      "isSilent": false
    }
  ],
  "subtitles": [
    {
      "id": "uuid",
      "start": 0.3,
      "end": 4.9,
      "text": "this is actually crazy",
      "keywords": ["crazy"],
      "sceneId": "uuid"
    }
  ],
  "viralScore": 82,
  "dominantEmotion": "hype",
  "totalScenes": 9,
  "silentParts": 2
}
```

---

## ⚡ Tech Stack

| Layer | Tech |
|-------|------|
| Frontend framework | React 18 + Vite |
| Styling | TailwindCSS v4 + CSS custom properties |
| State management | React `useReducer` + Context |
| Icons | Lucide React |
| Backend | Node.js + Express |
| File uploads | Multer |
| IDs | UUID v4 |
| Fonts | Syne + JetBrains Mono (Google Fonts) |

---

## 🔧 Extending to Production

### Real Video Analysis
Replace `generateScenes()` in `backend/index.js` with calls to:
- **OpenAI Whisper** — speech-to-text for real subtitles
- **Google Video Intelligence API** — real scene detection + emotion
- **AWS Rekognition Video** — label/face/emotion detection

```js
// Example: real Whisper subtitles
import OpenAI from "openai";
const openai = new OpenAI();
const transcript = await openai.audio.transcriptions.create({
  file: fs.createReadStream(videoPath),
  model: "whisper-1",
  response_format: "verbose_json",
  timestamp_granularities: ["segment"]
});
```

### Real Video Export
Install FFmpeg and use `fluent-ffmpeg`:
```bash
npm install fluent-ffmpeg
# macOS: brew install ffmpeg
# Ubuntu: apt install ffmpeg
```

```js
import ffmpeg from "fluent-ffmpeg";
// Cut silences, concat clips, overlay text, encode
```

### Real Meme API
```js
// Imgflip API
const memes = await fetch("https://api.imgflip.com/get_memes").then(r=>r.json());
```

### Database
Replace JSON file storage with:
- **SQLite** (local) via `better-sqlite3`
- **PostgreSQL** (production) via `pg` or Prisma

### Auth + Storage
- **Clerk** or **Auth0** for authentication
- **AWS S3** or **Cloudflare R2** for video storage

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| Port 3001 already in use | `lsof -ti:3001 \| xargs kill` |
| Port 5173 already in use | `lsof -ti:5173 \| xargs kill` |
| Video won't upload | Check file is a valid video (MP4 recommended) |
| CORS errors | Ensure backend is running on port 3001 |
| Fonts not loading | Check internet connection (Google Fonts) |
| Build errors | Delete `node_modules` and re-run `npm install` |

---

## 📄 License

MIT — build your startup on this.

---

## 👤 Author

**Mmbugraaslan**
- GitHub: [@Mmbugraaslan](https://github.com/Mmbugraaslan)

Built with ❤️ — feel free to fork, star, and build on top of it.

## 📄 License

MIT © 2026 [Mmbugraaslan](https://github.com/Mmbugraaslan)

> Herkes kullanabilir, değiştirebilir, dağıtabilir — ama kaynak belirtilmeli.
