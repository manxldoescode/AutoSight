const SurveillanceLog = require("../models/SurveillanceLog");
const mongoose = require("mongoose");

const getSessionLogs = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const logs = await SurveillanceLog.find({ session: sessionId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .lean();

    //Parsing aiResponse
    const formattedLogs = logs.map((log) => ({
      id: log._id,
      imageUrl: log.imageUrl,
      cloudinaryPublicId: log.cloudinaryPublicId,
      aiResult: JSON.parse(log.aiResponse),
      snippet: log.snippet,
      timestamp: log.createdAt,
    }));

    const total = await SurveillanceLog.countDocuments({ session: sessionId });

    res.json({
      success: true,
      data: formattedLogs,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      success: false,
      message: "Failed to fetch logs",
    });
  }
};

const getHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const result = await SurveillanceLog.aggregate([
      //filtering as per the userId
      { $match: { user: new mongoose.Types.ObjectId(userId) } },

      {
        $group: {
          _id: "$session",
          sessionStartTime: { $min: "$timestamps" },
          sessionEndTime: { $max: "$timestamps" },
          logs: {
            $push: {
              imageUrl: "$imageUrl",
              aiResponse: "$aiResponse",
              snipped: "$snipped",
              timestamp: "$timestamps",
            },
          },
        },
      },

      // splitting the work in two independent branches
      //
      {
        $facet: {
          //paginated data
          data: [
            { $sort: { sessionEndTime: -1 } },
            { $skip: skip },
            { $limit: limit },
          ],

          totalCount: [{ $count: "count" }],
        },
      },
    ]);

    //destructing the facet
    //

    const { data, totalCount } = result[0];
    const total = totalCount[0]?.count ?? 0;

    res.status(200).json({
      success: true,
      data,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (e) {
    console.error("Histroy fetch error", e);
    res.status(500).json({
      success: false,
      message: "Failed to fetch logs",
    });
  }
};
const deleteSessionLogs = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { deletedCount } = await SurveillanceLog.deleteMany({
      session: sessionId,
      user: req.user.id,
    });

    res.status(200).json({
      success: true,
      message: "Logs deleted successfully",
      deletedCount,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      success: false,
      message: "Failed to delete the logs",
    });
  }
};

module.exports = { getSessionLogs, getHistory, deleteSessionLogs };
