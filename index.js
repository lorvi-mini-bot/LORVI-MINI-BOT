// ==============================
// LORVI MINI BOT - SERVER SETTINGS
// ==============================
// Express server එක ආරම්භ කිරීම
const express = require("express");
const app = express();
__path = process.cwd();
const bodyParser = require("body-parser");
// SERVER PORT: Hosting platform එක PORT එකක් දුන්නොත් එය භාවිතා කරයි; නැත්නම් 8000.
const PORT = process.env.PORT || 8000;
// Pairing code ලබාදෙන API route එක pair.js ගොනුවෙන් ලබාගනී.
let code = require("./pair");
require("events").EventEmitter.defaultMaxListeners = 500;
// Pairing API URL එක: /code
app.use("/code", code);

// මුල් පිටුව ලෙස pair.html පෙන්වයි (pair.html ගොනුව project එකේ තිබිය යුතුය).
app.use("/", async (req, res, next) => {
  res.sendFile(__path + "/pair.html");
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
// Server එක තෝරාගත් PORT එකෙන් ක්‍රියාත්මක කිරීම
app.listen(PORT, () => {
  console.log(`⏩ Server running on http://localhost:` + PORT);
});

module.exports = app;
