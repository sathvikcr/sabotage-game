# Prompt & Sabotage — Real-Time Multiplayer Party Game

A full-stack real-time multiplayer browser game built for **live Zoom demos** and the Final Project rubric. Players join 4-letter rooms on laptops or phones, answer text prompts, secretly sabotage one submission each round, vote on the funniest answer, and expose the Saboteur.

Consecutive rounds with the most Best Answer votes build a **Hot Streak**. Tied top answers all count; a round without Best Answer votes resets the streak. Each win after the first adds a 50-point bonus. The match podium shows each player's longest streak, which is also saved to their profile and the global leaderboard.

## Tech Stack
- **Frontend:** React + Vite + `socket.io-client` (`client/`)
- **Backend:** Node.js + Express + Socket.IO (`server/`)
- **Database:** SQLite via `sql.js` persisted to `data/prompt_sabotage.db`
- **Auth:** Salted & hashed passwords using `bcryptjs` (`password_salt` + `password_hash`) and JWT sessions for both REST and WebSockets

## Project Structure
```text
prompt-sabotage/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuthScreen.jsx
│   │   │   ├── DeckStudio.jsx
│   │   │   ├── GameArena.jsx
│   │   │   └── LeaderboardAndDb.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── index.css
│   └── vite.config.js
├── server/
│   ├── db.js                # SQLite schema, persistence, default prompt decks
│   ├── index.js             # Express + Socket.IO entry point
│   ├── middleware/auth.js   # JWT verification
│   ├── routes/
│   │   ├── auth.js          # /api/auth/register, /login, /me
│   │   ├── decks.js         # /api/decks CRUD
│   │   └── leaderboard.js   # /api/leaderboard & /db-inspector
│   ├── game/engine.js       # Real-time Socket.IO room & round state machine
│   ├── game/streaks.js      # Best Answer streak progression and round bonuses
│   └── tests/smoke.test.js  # API & DB smoke test
├── render.yaml              # 1-click Render Web Service blueprint
├── Dockerfile               # Optional container deploy (Fly.io / Railway)
└── package.json
```

## Local Setup & Run
1. Install Node.js 18+ (https://nodejs.org/).
2. Install dependencies and start dev servers:
   ```bash
   npm install
   npm --prefix client install
   npm run dev
   ```
   - Frontend dev server: `http://localhost:5173`
   - Backend API + Socket.IO: `http://localhost:3001`
3. Run production build + single-server mode:
   ```bash
   npm run build
   npm start
   ```
   Open `http://localhost:3001`.
4. Run API & database smoke test:
   ```bash
   npm test
   ```

## Deploying Live (Render / Railway / Fly.io)
Do **not** use Vercel Serverless Functions because they drop persistent WebSocket connections. Instead deploy as a single Node Web Service:
- **Render (recommended, uses `render.yaml`):**
  - Push repo to GitHub -> New Web Service -> connect repo
  - **Build Command:** `npm install && npm run build`
  - **Start Command:** `npm start`
  - **Env Vars:** `JWT_SECRET=<random-secret>`
- **Railway / Fly.io:** Deploy directly using the included `Dockerfile` or `npm install && npm run build` + `npm start`.

## Zoom Demo Checklist (Dec 14 @ 6:30 PM)
1. Open the live hosted URL on screen share and log in.
2. Click **Create Game Room** -> read the 4-letter room code aloud or paste it into Zoom chat. Players enter it under **Join with a Room Code**. Add **Practice Bots** to fill the room if needed.
3. Play a 2-round match showing **Text Prompts**, **Secret Sabotage**, **Before vs. After Reveal**, **Hot Streak scoring**, and the **Final Podium**.
4. Click the **Leaderboard & DB** tab -> **Live SQLite DB Inspector** to show the professor the `users` table (`password_salt`, `password_hash`, updated `wins`, `total_score`), `decks`, and `matches` live right after the match!
