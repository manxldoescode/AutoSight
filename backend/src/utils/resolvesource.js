const { extractStreamUrl } = require("../services/streamService");
const resolveSource = async (sourceType, sourceUrl) => {
  switch (sourceType) {
    case "youtube":
      return await extractStreamUrl(sourceUrl);

    case "rtsp":
      if (!sourceUrl.startsWith("rtsp://") &&
          !sourceUrl.startsWith("rtsps://")) {
        throw new Error("Invalid RTSP URL");
      }

      return sourceUrl;

    default:
      throw new Error("Unsupported video source");
  }
};

module.exports = { resolveSource };
