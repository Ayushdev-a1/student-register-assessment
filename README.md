# Student register

A responsive student directory for recording class, stream, and career interests. This is an individual assessment project; the example names shown in the screenshots are fictional.

## Stack

- React + Vite frontend
- Node.js + Express REST API
- MongoDB with Mongoose

## Requirements

Node.js 20+, npm, and a running MongoDB instance (local or hosted).

## Setup

1. Clone this repository and open its root folder.
2. In `Backend`, run `npm install`, copy `.env.example` to `.env`, and set `MONGODB_URI`. Keep `.env` private.
3. In `Frontend`, run `npm install`. The Vite development server proxies `/api` to `http://localhost:5001`, so no frontend environment file is needed locally.
4. Start MongoDB.
5. Run `npm run dev` in `Backend` and `Frontend` in separate terminals.
6. Open the URL printed by Vite, normally `http://localhost:5173`.

The API uses port 5001 by default because macOS may use port 5000. Open the exact URL printed by Vite if port 5173 is occupied. For a separately hosted frontend, set `VITE_API_URL` to the full API URL and set `CLIENT_ORIGIN` in `Backend/.env` to that frontend's origin.

If `/api/students` returns the app's HTML instead of JSON, restart the Vite server so it loads `vite.config.js`. The frontend displays a readable API error if it receives a non-JSON response.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/students` | List students, newest first |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Add student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |

POST and PUT accept JSON with `name`, `classLevel` (`XI` or `XII`), `stream` (`Science PCM`, `Science PCB`, `Commerce`, or `Arts/Humanities`), and `interests`. Name and interests require 2 or more characters. Errors return a JSON `message` with an appropriate HTTP status.

## Structure

```text
Backend/src/server.js       Express setup, errors, MongoDB connection
Backend/src/models/        Mongoose student schema
Backend/src/routes/        Student API and request validation
Frontend/src/main.jsx      Page and filter state
Frontend/src/components/   Student form and records table
Frontend/src/hooks/        Student API state and actions
Frontend/src/style.css     Responsive visual system
Frontend/scripts/          Browser capture script
deliverables/              Desktop and mobile screenshots, demo video
```

## Verification

Run `npm run build` in `Frontend`. With both servers running, `node scripts/capture.mjs` in `Frontend` creates fictional sample records and checks create, search, class filtering, and edit while saving screenshots. The script expects the frontend on port 5174; edit `base` in the script if Vite uses another port. Run it only against a disposable local database because its fictional sample records stay there.

Run `node scripts/record-demo.mjs` in `Frontend` to record a 55-second walkthrough of adding, editing, searching, filtering, deleting, and the mobile layout. It uses fictional records and removes the records it creates. The script expects the frontend on port 5173; set `DEMO_URL` if it runs elsewhere. After reviewing the candidate video, replace `deliverables/demo.webm` with `deliverables/demo-candidate.webm`.

## Submission materials

- [Desktop screenshot](deliverables/desktop.png)
- [Mobile screenshot](deliverables/mobile.png)
- [Demo video](deliverables/demo.webm) (under 3 minutes)
- [Challenges and decisions](CHALLENGES.md)
