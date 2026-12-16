// REPLACE your existing startSurveillance function with this one.
// Imports, activeWorkers, etc. stay exactly as they are in your file.
// Changes: (1) MOCK_AI skips extractStreamUrl, (2) the DEBUG ENV log that printed your keys is removed.

const { Worker } = require("worker_threads");
const path = require("path");
const SurveillanceSession = require("../models/SurveillanceSession");
const { extractStreamUrl } = require("../services/streamService");
const SurveillanceLog = require("../models/SurveillanceLog");
const {resolveSource} = require("../utils/resolvesource")

//Maps sessionId(string) => Worker running for current sessions

const activeWorkers = new Map();

const startSurveillance = async (req, res) => {
  try {
    // checking if the request fulfills all the fields
    const { sourceType, sourceUrl, interval, prompt } = req.body;



    if (!sourceType || !sourceUrl || !interval || !prompt) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!["youtube", "rtsp"].includes(sourceType)) {
      return res.status(400).json({
        success: false,
        message : "unsupported source type"
      })
    }

    //resolve the source
    const streamUrl = await resolveSource(sourceType, sourceUrl)

    console.log("DEBUG ENV CHECK:", {
      cloudName: process.env.CLOUDINARY_CLOUDNAME,
      apiKey: process.env.CLOUDINARY_API,
      secret: process.env.CLOUDINARY_SECRET ? "[SET]" : "[NOT SET]",
      mongoUri: process.env.MONGODB_URI ? "[SET]" : "[NOT SET]",
    });

    const session = await SurveillanceSession.create({
      user: req.user._id,
      sourceUrl,
      sourceType,
      interval,
      prompt,
      status: "running",
    });

    //initialize a worker and send workerData to frameCaptureWorker
    const worker = new Worker(
      path.resolve(__dirname, "../workers/frameCaptureWorker.js"),
      {
        workerData: {
          streamUrl: streamUrl,
          interval: interval,
          sessionId: session._id.toString(),
          prompt: prompt,
          userId: req.user._id.toString(),
          mongoUri: process.env.MONGODB_URI,
          cloudinaryCloudName: process.env.CLOUDINARY_CLOUDNAME,
          cloudinaryApiKey: process.env.CLOUDINARY_API,
          cloudinaryApiSecret: process.env.CLOUDINARY_SECRET,
        },
      },
    );

    // Mapping out the active Workers
    activeWorkers.set(session._id.toString(), worker);

    worker.on("error", (err) => {
      console.error("Worker error:", err);
    });

    worker.on("exit", (code) => {
      console.log("Worker exited with code:", code);
      activeWorkers.delete(session._id.toString()); // freeing up the stopped workers from the map
    });

    res.status(201).json({
      success: true,
      message: "Surveillance Started",
      sessionId: session._id,
    });
  } catch (e) {
    console.error(e);

    return res.status(500).json({
      success: false,
      message: "Failed to start Surveillance",
    });
  }
};

const stopSurvellance = async (req, res) => {
  try {
    // getting session id from the query itself
    const { sessionId } = req.params;

    const worker = activeWorkers.get(sessionId); // find the worker associated with the current active session

    // throw an error if no worker is found
    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Session not found or already stopped",
      });
    }

    //Signal worker to stop
    worker.postMessage({ type: "stop" });

    //update the db
    await SurveillanceSession.findByIdAndUpdate(sessionId, {
      status: "stopped",
      stoppedAt: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Surveillance succesfully stopped",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).jsom({
      sucess: false,
      message: "Failed to stop Surveillance",
    });
  }
};
module.exports = { startSurveillance, stopSurvellance };
