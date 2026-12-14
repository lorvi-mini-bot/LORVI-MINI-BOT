const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const EventEmitter = require("events").EventEmitter;

const app = express();
const PORT = process.env.PORT || 8000;
const pairRouter = require("./pair");

EventEmitter.defaultMaxListeners = 500;
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "assets")));
app.use("/code", pairRouter);

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "pair.html"));
});

app.use((err, _req, res, _next) => {
  console.error("LORVI MINI BOT server error:", err.message);
  if (!res.headersSent) res.status(500).json({ code: "Service temporarily unavailable" });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`💜 LORVI MINI BOT running on port ${PORT}`);
  });
}

module.exports = app;
