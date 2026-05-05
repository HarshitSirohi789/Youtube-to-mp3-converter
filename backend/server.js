const express = require("express");
const { exec } = require("child_process");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

// 🔥 Download function
function downloadVideo(url) {
  return new Promise((resolve, reject) => {
    if (!url) return reject("URL missing");

    const fileName = `audio_${Date.now()}.mp3`;
    const filePath = path.join(__dirname, fileName);

    console.log("Processing started...");

    const command = `yt-dlp --no-playlist -x --audio-format mp3 -o "${filePath}" "${url}"`;

    exec(command, (error, stdout, stderr) => {
      console.log(stdout);
      console.log(stderr);

      if (error) {
        return reject(error.message);
      }

      console.log("Download complete ✅");
      resolve(fileName);
    });
  });
}

// 🔥 API
app.post("/process", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL required" });
    }

    const file = await downloadVideo(url);

    res.json({
      message: "Done ✅",
      downloadUrl: `http://localhost:5000/download/${file}`
    });

  } catch (err) {
    res.status(500).json({ error: err.toString() });
  }
});

// 🔥 Download route
app.get("/download/:file", (req, res) => {
  const filePath = path.join(__dirname, req.params.file);

  if (!fs.existsSync(filePath)) {
    return res.status(404).send("File not found");
  }

  res.download(filePath);
});

// 🔥 Start server
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});