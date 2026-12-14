const express = require("express");
const fs = require("fs");
const { exec } = require("child_process");
const router = express.Router();
const pino = require("pino");
const {
  default: makeWASocket,
  useMultiFileAuthState,
  delay,
  makeCacheableSignalKeyStore,
  Browsers,
  jidNormalizedUser,
} = require("@whiskeysockets/baileys");
const { upload } = require("./mega");

const PM2_APP_NAME = "lorvi-mini-bot";
const log = pino({ level: process.env.LOG_LEVEL || "info" });

function removeFile(filePath) {
  if (fs.existsSync(filePath)) {
    fs.rmSync(filePath, { recursive: true, force: true });
  }
}

function restartApp() {
  exec(`pm2 restart ${PM2_APP_NAME}`, (error) => {
    if (error) log.error({ err: error }, "Could not restart the app with PM2");
  });
}

router.get("/", async (req, res) => {
  const number = String(req.query.number || "").replace(/\D/g, "");
  if (number.length < 10 || number.length > 15) {
    return res.status(400).json({ code: "Please enter a valid phone number with country code." });
  }

  async function startPairing() {
    const { state, saveCreds } = await useMultiFileAuthState("./session");
    let socket;
    try {
      socket = makeWASocket({
        auth: {
          creds: state.creds,
          keys: makeCacheableSignalKeyStore(
            state.keys,
            pino({ level: "fatal" }).child({ level: "fatal" })
          ),
        },
        printQRInTerminal: false,
        logger: pino({ level: "fatal" }).child({ level: "fatal" }),
        browser: Browsers.macOS("Safari"),
      });

      if (!socket.authState.creds.registered) {
        await delay(1500);
        const code = await socket.requestPairingCode(number);
        if (!res.headersSent) res.json({ code });
      }

      socket.ev.on("creds.update", saveCreds);
      socket.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
        if (connection === "open") {
          try {
            await delay(10000);
            const authPath = "./session/";
            const userJid = jidNormalizedUser(socket.user.id);
            const fileName = `lorvi-${Date.now()}.json`;
            const megaUrl = await upload(fs.createReadStream(authPath + "creds.json"), fileName);
            const sessionId = megaUrl.replace("https://mega.nz/file/", "");

            // A WhatsApp session ID is a password-like secret. Send it only to
            // the WhatsApp account that completed this pairing; never log it.
            await socket.sendMessage(userJid, {
              text: `💜 *LORVI MINI BOT*\n\nYour session ID is ready:\n\n${sessionId}\n\n⚠️ *Keep this ID private. Never share it with anyone.*\n\nStore it securely and use it only in your own bot configuration.`,
            });
          } catch (error) {
            log.error({ err: error }, "Pairing completed but session delivery failed");
            restartApp();
          } finally {
            await delay(100);
            removeFile("./session");
          }
        } else if (
          connection === "close" &&
          lastDisconnect?.error?.output?.statusCode !== 401
        ) {
          await delay(10000);
          startPairing().catch((error) => log.error({ err: error }, "Pairing reconnect failed"));
        }
      });
    } catch (error) {
      log.error({ err: error }, "Pairing request failed");
      removeFile("./session");
      if (!res.headersSent) res.status(503).json({ code: "Service temporarily unavailable. Please try again later." });
      restartApp();
    }
  }

  try {
    await startPairing();
  } catch (error) {
    log.error({ err: error }, "Could not initialize pairing");
    if (!res.headersSent) res.status(503).json({ code: "Service temporarily unavailable." });
  }
});

process.on("uncaughtException", (error) => {
  log.error({ err: error }, "Uncaught exception");
  restartApp();
});

module.exports = router;
