# AutoSight

AutoSight is an AI-assisted surveillance dashboard that monitors YouTube video sources, captures frames at a configurable interval, uploads evidence frames to Cloudinary, and uses an OpenAI-compatible vision model through GitHub Models to detect anomalies based on your custom prompt.

![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-TypeScript-61DAFB?logo=react&logoColor=111)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Dashboard-646CFF?logo=vite&logoColor=white)

## Features

- User authentication with JWT and hashed passwords.
- Start and stop surveillance sessions from a YouTube link.
- Configurable frame capture interval.
- Prompt-based anomaly detection using AI vision analysis.
- Background frame capture using Node.js `worker_threads`.
- Stream extraction with `yt-dlp`.
- Frame capture with `ffmpeg` through `fluent-ffmpeg`.
- Cloudinary image uploads for captured frames.
- MongoDB storage for users, surveillance sessions, and logs.
- React dashboard with:
  - Login/signup UI
  - Live surveillance feed
  - Session history
  - Search
  - Delete session logs
  - Stop live surveillance sessions

## Tech Stack

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Cloudinary
- OpenAI SDK
- GitHub Models/OpenAI-compatible inference endpoint
- fluent-ffmpeg
- yt-dlp
- worker_threads

### Frontend

- React
- TypeScript
- Vite
- React Router
- ESLint

## Project Structure

~~~text
hackathon/
├── backend/
│   ├── package.json
│   └── src/
│       ├── config/
│       │   ├── cloudinary.js
│       │   └── openai.js
│       ├── controller/
│       │   ├── auth-controller.js
│       │   ├── log-controller.js
│       │   └── surveillance-controller.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   └── errorHandler.js
│       ├── models/
│       │   ├── SurveillanceLog.js
│       │   ├── SurveillanceSession.js
│       │   └── users.js
│       ├── routes/
│       │   ├── auth-routes.js
│       │   └── surveillance-routes.js
│       ├── services/
│       │   ├── aiService.js
│       │   └── streamService.js
│       ├── workers/
│       │   └── frameCaptureWorker.js
│       └── server.js
├── frontend/
│   └── dashboard/
│       ├── package.json
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   ├── utils/
│       │   ├── App.tsx
│       │   └── main.tsx
│       └── vite.config.ts
└── surveillance-dashboard.html
~~~

## Prerequisites

Before running the project, make sure you have:

- Node.js installed
- npm installed
- A MongoDB connection string
- A Cloudinary account
- A GitHub Models token or OpenAI-compatible API token
- `ffmpeg` installed and available on your system `PATH`
- `yt-dlp` installed and available on your system `PATH`

You can verify the external tools with:

~~~bash
ffmpeg -version
yt-dlp --version
~~~

## Environment Variables

Create a `.env` file inside the `backend/` folder:

~~~env
PORT=5000
MONGODB_URI=mongodb+srv://your-user:your-password@your-cluster/your-database
JWT_SECRET_KEY=replace-with-a-long-random-secret
GITHUB_TOKEN=your-github-models-token
CLOUDINARY_CLOUDNAME=your-cloudinary-cloud-name
CLOUDINARY_API=your-cloudinary-api-key
CLOUDINARY_SECRET=your-cloudinary-api-secret
~~~

### Environment Variable Reference

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Backend server port. Defaults to `5000`. |
| `MONGODB_URI` | Yes | MongoDB database connection string. |
| `JWT_SECRET_KEY` | Yes | Secret key used to sign JWT tokens. |
| `GITHUB_TOKEN` | Yes | Token used for GitHub Models/OpenAI-compatible inference. |
| `CLOUDINARY_CLOUDNAME` | Yes | Cloudinary cloud name. |
| `CLOUDINARY_API` | Yes | Cloudinary API key. |
| `CLOUDINARY_SECRET` | Yes | Cloudinary API secret. |

Do not commit real secrets to GitHub.

## Backend Setup

From the repository root:

~~~bash
cd backend
npm install
npm run dev
~~~

The backend will start on:

~~~text
http://localhost:5000
~~~

For production-style startup:

~~~bash
npm start
~~~

## Frontend Setup

From the repository root:

~~~bash
cd frontend/dashboard
npm install
npm run dev
~~~

The Vite dev server usually runs on:

~~~text
http://localhost:5173
~~~

Additional frontend commands:

~~~bash
npm run build
npm run lint
npm run preview
~~~

## API Routes

Base URL for local development:

~~~text
http://localhost:5000
~~~

### Authentication

| Method | Route | Auth Required | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Register a new user. |
| `POST` | `/auth/login` | No | Log in and receive an access token. |

Example register/login body:

~~~json
{
  "username": "user@example.com",
  "password": "your-password"
}
~~~

### Surveillance

Protected routes require this header:

~~~text
Authorization: Bearer <accessToken>
~~~

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/start` | Start a new surveillance session. |
| `POST` | `/api/stop/:sessionId` | Stop an active surveillance session. |
| `GET` | `/api/logs/history?page=1&limit=10` | Fetch paginated surveillance history. |
| `GET` | `/api/logs/:sessionId?page=1&limit=20` | Fetch logs for a specific session. |
| `DELETE` | `/api/logs/:sessionId` | Delete logs for a specific session. |

Example start surveillance body:

~~~json
{
  "youtubeUrl": "https://www.youtube.com/watch?v=example",
  "interval": 10,
  "prompt": "Detect suspicious activity, unusual movement, or unsafe behavior."
}
~~~

The `interval` value is in seconds.

## How It Works

1. A user logs in through the React dashboard.
2. The user submits a YouTube URL, interval, and monitoring prompt.
3. The backend extracts a playable stream URL using `yt-dlp`.
4. A background worker starts capturing frames using `ffmpeg`.
5. Each frame is converted to base64 and sent to the AI vision model.
6. Captured frames are uploaded to Cloudinary.
7. AI results and image URLs are saved in MongoDB.
8. The dashboard polls the backend and displays live logs.
9. Users can stop sessions, view history, search logs, and delete old session data.

## Important Notes

- The backend register route is currently `POST /auth/register`.
- If the frontend signup request points to `/auth/signup`, update it to `/auth/register` or add a matching backend route.
- Backend CORS is configured for local frontend origins. Update `backend/src/server.js` if your frontend runs on a different URL.
- `ffmpeg` and `yt-dlp` must be installed outside of npm and available on your system `PATH`.
- Video extraction may fail if the source blocks extraction or if `yt-dlp` is outdated.
- Keep your JWT secret, GitHub token, MongoDB URI, and Cloudinary credentials private.

## Deployment Checklist

Before deploying:

- Set all backend environment variables on your hosting platform.
- Install `ffmpeg` and `yt-dlp` on the backend server or container.
- Update CORS origins for your production frontend URL.
- Point the frontend API calls to the deployed backend URL.
- Use a production MongoDB database.
- Use a production Cloudinary account.
- Run the frontend production build:

~~~bash
cd frontend/dashboard
npm run build
~~~

## Future Improvements

- Add a root-level Docker setup.
- Add centralized frontend API configuration instead of hardcoded localhost URLs.
- Add refresh tokens for longer sessions.
- Add better error reporting for failed stream extraction.
- Add tests for backend controllers and frontend components.
- Add role-based access control for multi-user surveillance teams.

## License

The backend package currently lists the ISC license. If this project will be published publicly, consider adding a root `LICENSE` file.
