// REPLACE workers/frameCaptureWorker.js with this file.
// Same as yours, except: when MOCK_AI=true the AI call and Cloudinary upload are faked,
// and ffmpeg reads a built-in test pattern instead of a YouTube stream (no video file needed).
// Also: frames are deleted right after use, and secrets are no longer printed.

const { workerData, parentPort } = require("worker_threads");
const ffmpeg = require("fluent-ffmpeg");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { assessAnomaly } = require("../services/aiService");
const SurveillanceLog = require("../models/SurveillanceLog");
const cloudinary = require("cloudinary").v2;

const {
  streamUrl,
  interval,
  sessionId,
  prompt,
  userId,
  mongoUri,
  cloudinaryCloudName,
  cloudinaryApiKey,
  cloudinaryApiSecret,
} = workerData;

const MOCK = process.env.MOCK_AI === "true";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

cloudinary.config({
  cloud_name: cloudinaryCloudName,
  api_key: cloudinaryApiKey,
  api_secret: cloudinaryApiSecret,
});

console.log(
  "Worker started for session:",
  sessionId,
  MOCK ? "(MOCK MODE)" : "",
);

mongoose
  .connect(mongoUri)
  .then(() => console.log("mongodb is successfully connected for worker"))
  .catch((e) => console.error("An Error has occured : ", e));

const outputDir = path.join(__dirname, "../uploads/frames", sessionId);
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

let frameCount = 0;
let isCapturing = false;
let captureSeekTime = 0;
let shouldStop = false;

async function captureFrame() {
  if (shouldStop) return;
  if (isCapturing) return;

  isCapturing = true;
  const outputPath = path.join(outputDir, `frame_${Date.now()}.jpg`);
  const seekTime = captureSeekTime;
  captureSeekTime += interval;

  // Where ffmpeg gets its picture from
  let command;
  if (MOCK) {
    // built-in test pattern, so no YouTube and no video file are needed
    command = ffmpeg()
      .input("testsrc=size=1280x720:rate=1")
      .inputFormat("lavfi");
  } else {
    command = ffmpeg(streamUrl)
      .inputOptions([
        "-fflags +nobuffer+discardcorrupt",
        "-flags low_delay",
        "-analyzeduration 0",
      ])
      .seekInput(seekTime);
  }

  command
    .frames(1)
    .outputOptions(["-q:v 2"])
    .output(outputPath)
    .on("end", async () => {
      frameCount++;
      console.log(`Frame ${frameCount} saved`);

      try {
        const imageBuffer = fs.readFileSync(outputPath);
        const base64Image = imageBuffer.toString("base64");

        // AI call (faked in mock mode)
        let result;
        if (MOCK) {
          await sleep(300 + Math.random() * 400);
          result = {
            anomalyDetected: false,
            severity: "low",
            description: "Mock: nothing unusual detected",
          };
        } else {
          result = await assessAnomaly(base64Image, prompt);
        }
        console.log("AI Result:", result);

        try {
          // Cloudinary upload (faked in mock mode)
          let cloudinary_res;
          if (MOCK) {
            await sleep(150 + Math.random() * 250);
            cloudinary_res = {
              secure_url: "https://example.com/mock.jpg",
              public_id: `mock_${sessionId}_${Date.now()}`,
            };
          } else {
            cloudinary_res = await cloudinary.uploader.upload(outputPath, {
              folder: `surveillance/${sessionId}`,
            });
          }

          // Database write: always real
          await SurveillanceLog.create({
            session: sessionId,
            user: userId,
            imageUrl: cloudinary_res.secure_url,
            cloudinaryPublicId: cloudinary_res.public_id,
            aiResponse: JSON.stringify(result),
            snippet: result.description,
          });
        } catch (error) {
          console.error("Upload has failed", error);
        }

        if (result.anomalyDetected) {
          console.log(
            `⚠️  ANOMALY (${result.severity}): ${result.description}`,
          );
        }
      } catch (err) {
        console.error("Processing error:", err.message);
      }

      fs.promises.unlink(outputPath).catch(() => {}); // don't let frames pile up on disk
      isCapturing = false;
    })
    .on("error", (err) => {
      console.error("FFmpeg error:", err.message);
      isCapturing = false;
    })
    .run();
}

async function stopWorker() {
  console.log("Worker stopping gracefully for session", sessionId);

  shouldStop = true;
  clearInterval(captureInterval);

  const pollIntervalMs = 200;
  const timeoutMs = 5000;
  let elapsed = 0;

  await new Promise((resolve) => {
    const poller = setInterval(() => {
      elapsed += pollIntervalMs;
      if (!isCapturing || elapsed >= timeoutMs) {
        if (isCapturing) {
          console.warn("Stop timeout reached");
        }
        clearInterval(poller);
        resolve();
      }
    }, pollIntervalMs);
  });

  try {
    await fs.promises.rm(outputDir, { recursive: true, force: true });
    await mongoose.connection.close();
    console.log("MongoDB connection closed");
  } catch (err) {
    console.error("Error closing mongoDb connectoin", err.message);
  }

  process.exit(0);
}

parentPort.on("message", (msg) => {
  if (msg?.type === "stop") {
    stopWorker();
  }
});

captureFrame();
const captureInterval = setInterval(captureFrame, interval * 1000);
