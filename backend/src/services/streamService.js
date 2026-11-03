const { execFile } = require("child_process");

const extractStreamUrl = (youtubeUrl) => {
  return new Promise((resolve, reject) => {
    // Each flag and its value MUST be its own element in the array
    const args = [
      "-g",
      "-f",
      "b", // 'b' stands for best single file (video+audio combined)
      "--no-playlist",
      "--no-warnings",
      // If you MUST use cookies, split them like this:
      // '--cookies-from-browser', 'chrome',
      youtubeUrl,
    ];

    // Increased timeout to 60s just in case, but usually it should take < 5s
    execFile("yt-dlp", args, { timeout: 60000 }, (error, stdout, stderr) => {
      if (error) {
        // Log stderr here to see the REAL reason it failed
        console.error(`yt-dlp stderr: ${stderr}`);
        return reject(
          new Error(`Failed to extract stream URL: ${error.message}`),
        );
      }

      const urls = stdout.split("\n").filter(Boolean);

      if (!urls.length) {
        return reject(new Error("No stream URL found"));
      }

      // Trim to remove any trailing newlines
      resolve(urls[0].trim());
    });
  });
};

async function getFrame(youtubeUrl) {
  if (process.env.MOCK_AI === "true") {
    return Buffer.from("fake-frame"); // skip yt-dlp/ffmpeg/download entirely
  }
  return await realGetFrame(youtubeUrl);
}

module.exports = { extractStreamUrl };
