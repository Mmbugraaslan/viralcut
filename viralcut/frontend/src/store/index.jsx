import { createContext, useContext, useReducer } from "react";

const initialState = {
  // Upload
  video: null,          // { videoId, url, filename, size, duration }
  uploadProgress: 0,
  // Analysis
  analysis: null,       // { scenes, subtitles, viralScore, ... }
  // Edit
  editResult: null,     // { timeline, subtitles, totalDuration, ... }
  // Playback
  currentTime: 0,
  isPlaying: false,
  // UI
  stage: "idle",        // idle | uploading | analyzing | editing | done
  error: null,
  niche: "vlog",
  hookText: "",
  selectedScene: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_UPLOAD_PROGRESS": return { ...state, uploadProgress: action.payload };
    case "SET_VIDEO": return { ...state, video: action.payload, stage: "uploaded" };
    case "SET_ANALYSIS": return { ...state, analysis: action.payload };
    case "SET_EDIT_RESULT": return { ...state, editResult: action.payload };
    case "SET_STAGE": return { ...state, stage: action.payload };
    case "SET_ERROR": return { ...state, error: action.payload };
    case "SET_CURRENT_TIME": return { ...state, currentTime: action.payload };
    case "SET_PLAYING": return { ...state, isPlaying: action.payload };
    case "SET_NICHE": return { ...state, niche: action.payload };
    case "SET_HOOK_TEXT": return { ...state, hookText: action.payload };
    case "SET_SELECTED_SCENE": return { ...state, selectedScene: action.payload };
    case "RESET": return { ...initialState };
    default: return state;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}
