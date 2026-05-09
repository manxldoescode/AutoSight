// Credentials are now passed explicitly via workerData instead.
const { workerData, parentPort } = require("worker_threads");
const ffmpeg = require("fluent-ffmpeg");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { assessAnomaly } = require("../services/aiService");
const SurveillanceLog = require("../models/SurveillanceLog");

// Configure cloudinary inline using workerData values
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

cloudinary.config({
  cloud_name: cloudinaryCloudName,
  api_key: cloudinaryApiKey,
  api_secret: cloudinaryApiSecret,
});

console.log("Worker started for session:", sessionId);
console.log(
  "cloudinary config loaded:",
  cloudinaryCloudName,
  cloudinaryApiKey,
  cloudinaryApiSecret,
);

// Use mongoUri passed from workerData (not process.env)
mongoose
  .connect(mongoUri)
  .then(() => console.log("mongodb is successfully connected for worker"))
  .catch((e) => console.error("An Error has occured : ", e));

const outputDir = path.join(__dirname, "../uploads/frames", sessionId);
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

let frameCount = 0;
let isCapturing = false; // flag -> for capturing the frame and assessing the anomaly
let captureSeekTime = 0;
let shouldStop = false; // flag -> for stopping the worker, if it recieves a stop signal

async function captureFrame() {
  if (shouldStop) return;
  if (isCapturing) return;

  isCapturing = true;
  const outputPath = path.join(outputDir, `frame_${Date.now()}.jpg`);
  const seekTime = captureSeekTime;
  captureSeekTime += interval;

  ffmpeg(streamUrl)
    .inputOptions([
      "-fflags +nobuffer+discardcorrupt", // skip buffered/stale data, drop corrupt packets
      "-flags low_delay", // minimise internal latency
      "-analyzeduration 0", // skip the 5s analysis phase that anchors to old frames
    ])
    .seekInput(seekTime) // jump ~1s into the stream buffer to land on a live frame
    .frames(1)
    .outputOptions(["-q:v 2"])
    .output(outputPath)
    .on("end", async () => {
      frameCount++;
      console.log(`Frame ${frameCount} saved`);

      try {
        const imageBuffer = fs.readFileSync(outputPath);
        const base64Image = imageBuffer.toString("base64");

        console.log(prompt);

        const result = await assessAnomaly(base64Image, prompt);
        console.log("AI Result:", result);

        try {
          const cloudinary_res = await cloudinary.uploader.upload(outputPath, {
            folder: `surveillance/${sessionId}`,
          });

          console.log(cloudinary_res.secure_url);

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
    // delete the session Files which were being stored locally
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
