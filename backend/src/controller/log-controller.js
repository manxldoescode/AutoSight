const SurveillanceLog = require("../models/SurveillanceLog");

const getSessionLogs = async (req , res) => {
    try {
        const {sessionId} = req.params;
        const {page = 1, limit = 20} = req.query;

        const logs = await SurveillanceLog.find({session : sessionId})
        .sort({createdAt : -1})
        .skip((page - 1) * limit)
        .lean();

        //Parsing aiResponse
        const formattedLogs = logs.map(log => ({
            id : log._id,
            imagePath : log.imagePath,
            aiResult : JSON.parse(log.aiResponse),
            snippet : log.snipped,
            timestamp : log.createdAt

        }));

        const total = await SurveillanceLog.countDocuments({session : sessionId});

        res.json({
            success : true,
            data : formattedLogs,
            pagination :{
                total,
                page : parseInt(page),
                limit : parseInt(limit),
                pages : Math.ceil(total/limit)
            }
        });




    } catch (e) {

        console.error(e);
        res.status(500).json({
            success : false,
            message : "Failed to fetch logs"
        })

    }
}

module.exports = { getSessionLogs }