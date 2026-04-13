const BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

export async function uploadVideo(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("video", file);

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    });

    xhr.addEventListener("load", () => {
      if (xhr.status === 200) resolve(JSON.parse(xhr.responseText));
      else reject(new Error(JSON.parse(xhr.responseText)?.error || "Upload failed"));
    });

    xhr.addEventListener("error", () => reject(new Error("Network error")));
    xhr.open("POST", `${BASE}/api/upload`);
    xhr.send(formData);
  });
}

export async function analyzeVideo(videoId, niche = "vlog") {
  const res = await fetch(`${BASE}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoId, niche }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Analysis failed");
  return res.json();
}

export async function autoEdit(videoId, niche = "vlog", hookText = "") {
  const res = await fetch(`${BASE}/api/auto-edit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoId, niche, hookText }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Edit failed");
  return res.json();
}

export async function exportVideo(videoId) {
  const res = await fetch(`${BASE}/api/export`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoId }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Export failed");
  return res.json();
}
