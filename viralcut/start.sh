#!/bin/bash
# ViralCut — Start both servers

RED='\033[0;31m'
CYAN='\033[0;36m'
GREEN='\033[0;32m'
BOLD='\033[1m'
RESET='\033[0m'

echo ""
echo -e "${CYAN}${BOLD}  🎬 ViralCut AI Video Editor${RESET}"
echo -e "${CYAN}  ─────────────────────────────${RESET}"
echo ""

# Check Node
if ! command -v node &>/dev/null; then
  echo -e "${RED}  ✗ Node.js not found. Install from https://nodejs.org${RESET}"
  exit 1
fi

NODE_VER=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VER" -lt 18 ]; then
  echo -e "${RED}  ✗ Node.js 18+ required (found v$NODE_VER)${RESET}"
  exit 1
fi

echo -e "  ${GREEN}✓ Node.js $(node -v)${RESET}"

# Install deps
echo ""
echo -e "  📦 Installing dependencies…"
npm install --prefix backend --silent
npm install --prefix frontend --silent
echo -e "  ${GREEN}✓ Dependencies installed${RESET}"

# Start backend
echo ""
echo -e "  🚀 Starting backend on ${CYAN}http://localhost:3001${RESET}"
npm run dev --prefix backend &
BACKEND_PID=$!

sleep 1

# Start frontend
echo -e "  🎨 Starting frontend on ${CYAN}http://localhost:5173${RESET}"
npm run dev --prefix frontend &
FRONTEND_PID=$!

echo ""
echo -e "  ${GREEN}${BOLD}Both servers running!${RESET}"
echo -e "  Open: ${CYAN}http://localhost:5173${RESET}"
echo ""
echo -e "  Press ${BOLD}Ctrl+C${RESET} to stop"
echo ""

# Cleanup on exit
trap "echo ''; echo '  Stopping servers…'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT TERM

wait
