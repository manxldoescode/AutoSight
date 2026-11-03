import http from "k6/http";
import { check, sleep } from "k6";

// ---------- CONFIG (override with -e flags) ----------
const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";
const BASE_PATH = __ENV.BASE_PATH || "/api"; // where your router is mounted. CHANGE THIS
const TOKEN = __ENV.TOKEN || "";
const PEAK_VUS = parseInt(__ENV.PEAK_VUS || "50", 10);
const STEP_TIME = __ENV.STEP_TIME || "2m";
// true  = each /start session is stopped again after its logs are checked (steady load)
// false = sessions are left running, so active sessions pile up (tests max concurrent sessions)
const STOP_SESSIONS = (__ENV.STOP_SESSIONS || "true") === "true";
const SEED_SESSIONS = parseInt(__ENV.SEED_SESSIONS || "10", 10); // sessions created before the test

// Body for POST /start: { youtubeUrl, interval, prompt }
const YOUTUBE_URL = __ENV.YOUTUBE_URL || "https://youtube.com/watch?v=loadtest"; // use a real, live/valid URL
const INTERVAL = parseInt(__ENV.INTERVAL || "30", 10); // match your API's unit (seconds? ms?). Higher = lighter load
const PROMPT =
  __ENV.PROMPT || "Describe any people or unusual activity in the scene.";
const START_BODY = JSON.stringify({
  youtubeUrl: YOUTUBE_URL,
  interval: INTERVAL,
  prompt: PROMPT,
});

// Traffic mix (sums to 1)
const MIX = {
  history: 0.35, // GET  /logs/history
  sessionLogs: 0.5, // GET  /logs/:sessionId  (IDs created by /start)
  start: 0.15, // POST /start, then fetches that session's logs
};

const API = `${BASE_URL}${BASE_PATH}`;

function stagesFor(peak) {
  const steps = [0.2, 0.4, 0.6, 0.8, 1.0];
  const stages = [];
  for (const s of steps) {
    const t = Math.max(1, Math.round(peak * s));
    stages.push({ duration: "30s", target: t });
    stages.push({ duration: STEP_TIME, target: t });
  }
  stages.push({ duration: "1m", target: 0 });
  return stages;
}

function scenario(execName, weight) {
  return {
    executor: "ramping-vus",
    exec: execName,
    startVUs: 0,
    stages: stagesFor(PEAK_VUS * weight),
    gracefulRampDown: "30s",
  };
}

export const options = {
  scenarios: {
    history: scenario("getHistory", MIX.history),
    sessionLogs: scenario("getSessionLogs", MIX.sessionLogs),
    start: scenario("startSession", MIX.start),
  },
  thresholds: {
    http_req_failed: [
      { threshold: "rate<0.02", abortOnFail: true, delayAbortEval: "1m" },
    ],
    http_req_duration: ["p(95)<1500"],
    "http_req_duration{endpoint:history}": ["p(95)<800"],
    "http_req_duration{endpoint:sessionLogs}": ["p(95)<800"],
    "http_req_duration{endpoint:start}": ["p(95)<2000"],
    "http_req_failed{endpoint:start}": ["rate<0.02"],
    "http_req_duration{endpoint:stop}": ["p(95)<1000"],
  },
};

// ---------- HELPERS ----------
const headers = {
  "Content-Type": "application/json",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};
const params = (endpoint) => ({ headers, tags: { endpoint } });

// Gets the sessionId out of the /start response.
// Looks for sessionId / _id / id at the top level or inside data / session.
// If your response looks different, change this function.
function extractSessionId(body) {
  try {
    const j = JSON.parse(body);
    const pick = (o) => o && (o.sessionId || o._id || o.id);
    return pick(j) || pick(j.data) || pick(j.session) || null;
  } catch (e) {
    return null;
  }
}

// ---------- SETUP: create a few real sessions before the test ----------
export function setup() {
  const ids = [];
  for (let i = 0; i < SEED_SESSIONS; i++) {
    const res = http.post(`${API}/start`, START_BODY, { headers });
    if (res.status !== 200 && res.status !== 201) {
      throw new Error(
        `Setup failed: POST ${API}/start returned ${res.status}. ` +
          `Check BASE_URL, BASE_PATH, TOKEN and START_BODY. Body: ${String(res.body).slice(0, 200)}`,
      );
    }
    const id = extractSessionId(res.body);
    if (!id) {
      throw new Error(
        `Setup failed: could not find a sessionId in the /start response. ` +
          `Update extractSessionId(). Body: ${String(res.body).slice(0, 300)}`,
      );
    }
    ids.push(id);
  }
  console.log(`Setup: created ${ids.length} session(s)`);
  return { sessionIds: ids };
}

// ---------- SCENARIO FUNCTIONS ----------
export function getHistory() {
  const res = http.get(`${API}/logs/history`, params("history"));
  check(res, { "history 200": (r) => r.status === 200 });
  sleep(Math.random() * 2 + 1);
}

export function getSessionLogs(data) {
  const id =
    data.sessionIds[Math.floor(Math.random() * data.sessionIds.length)];
  const res = http.get(`${API}/logs/${id}`, params("sessionLogs"));
  check(res, { "session logs 200": (r) => r.status === 200 });
  sleep(Math.random() * 2 + 1);
}

// Realistic flow: start a session, then check its logs a moment later
export function startSession() {
  const res = http.post(`${API}/start`, START_BODY, params("start"));
  const ok = check(res, {
    "start ok": (r) => r.status === 200 || r.status === 201,
  });
  if (ok) {
    const id = extractSessionId(res.body);
    if (id) {
      sleep(1);
      const logs = http.get(`${API}/logs/${id}`, params("sessionLogs"));
      check(logs, { "new session logs 200": (r) => r.status === 200 });
      if (STOP_SESSIONS) {
        sleep(Math.random() * 3 + 2);
        const stop = http.post(`${API}/stop/${id}`, null, params("stop"));
        check(stop, { "stop ok": (r) => r.status === 200 || r.status === 201 });
      }
    }
  }
  sleep(Math.random() * 4 + 3);
}

// ---------- TEARDOWN: stop the sessions created in setup ----------
export function teardown(data) {
  for (const id of data.sessionIds) {
    http.post(`${API}/stop/${id}`, null, { headers });
  }
  console.log(`Teardown: stopped ${data.sessionIds.length} seeded session(s)`);
}
