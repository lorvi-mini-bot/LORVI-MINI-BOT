const express = require("express");
const fs = require("fs");
const { exec } = require("child_process");
let router = express.Router();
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

function removeFile(FilePath) {
  if (!fs.existsSync(FilePath)) return false;
  fs.rmSync(FilePath, { recursive: true, force: true });
}

router.get("/", async (req, res) => {
  let num = String(req.query.number || "");
  num = num.replace(/[^0-9]/g, "");
  if (num.length < 8 || num.length > 15) {
    return res.status(400).send({ code: "කරුණාකර රටේ කේතය සමඟ නිවැරදි දුරකථන අංකයක් ඇතුළත් කරන්න." });
  }
  async function LorviWebPair() {
    const { state, saveCreds } = await useMultiFileAuthState(`./session`);
    try {
      let LorviWebPairSocket = makeWASocket({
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

      if (!LorviWebPairSocket.authState.creds.registered) {
        await delay(1500);
        num = num.replace(/[^0-9]/g, "");
        const code = await LorviWebPairSocket.requestPairingCode(num);
        if (!res.headersSent) {
          await res.send({ code });
        }
      }

      LorviWebPairSocket.ev.on("creds.update", saveCreds);
      LorviWebPairSocket.ev.on("connection.update", async (s) => {
        const { connection, lastDisconnect } = s;
        if (connection === "open") {
          try {
            await delay(10000);
            // Session credentials ගොනුව සුරැකී ඇති බව තහවුරු කරගැනීම.
            fs.accessSync("./session/creds.json", fs.constants.R_OK);

            const auth_path = "./session/";
            const user_jid = jidNormalizedUser(LorviWebPairSocket.user.id);

            function randomMegaId(length = 6, numberLength = 4) {
              const characters =
                "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
              let result = "";
              for (let i = 0; i < length; i++) {
                result += characters.charAt(
                  Math.floor(Math.random() * characters.length)
                );
              }
              const number = Math.floor(
                Math.random() * Math.pow(10, numberLength)
              );
              return `${result}${number}`;
            }

            const mega_url = await upload(
              fs.createReadStream(auth_path + "creds.json"),
              `${randomMegaId()}.json`
            );

            const string_session = mega_url.replace(
              "https://mega.nz/file/",
              ""
            );

            const sid = `💜 *ආයුබෝවන්! LORVI MINI BOT වෙත සාදරයෙන් පිළිගනිමු!* 💜\n\nඔබගේ WhatsApp ගිණුම සාර්ථකව සම්බන්ධ වුණා. අපගේ සේවාව තෝරාගත්තාට බොහොම ස්තුතියි! ✨\n\n🔐 *ඔබගේ SESSION ID:*\n\n👉 ${string_session} 👈\n\n📌 මෙම Session ID එක ඔබගේ bot project එකේ අදාළ සැකසුමට ඇතුළත් කරන්න.\n\n💟 ඔබගේ LORVI MINI BOT ගමන සාර්ථක, පහසු සහ සතුටුදායක එකක් වේවා!\n\n— *LORVI MINI BOT TEAM*` ;
            const mg = `⚠️ *ආරක්ෂක දැනුම්දීම* ⚠️\n\nඔබගේ Session ID එක ඔබගේ WhatsApp ගිණුමට ප්‍රවේශ වීමට භාවිතා විය හැකියි. එය කිසිවෙකුටත් යවන්න එපා. පොදු තැන්වල පළ කරන්නත් එපා. 💜` ;
            const dt = await LorviWebPairSocket.sendMessage(user_jid, {
              image: {
                url: "https://res.cloudinary.com/fiv4xwka/image/upload/v1797249322/lorvi-mini-bot-avatar.png",
              },
              caption: sid,
            });
            const msg = await LorviWebPairSocket.sendMessage(user_jid, {
              text: string_session,
            });
            const msg1 = await LorviWebPairSocket.sendMessage(user_jid, { text: mg });
          } catch (e) {
            exec("pm2 restart lorvi-mini-bot");
          }

          await delay(100);
          return await removeFile("./session");
        } else if (
          connection === "close" &&
          lastDisconnect &&
          lastDisconnect.error &&
          lastDisconnect.error.output.statusCode !== 401
        ) {
          await delay(10000);
          LorviWebPair();
        }
      });
    } catch (err) {
      exec("pm2 restart lorvi-mini-bot");
      console.log("service restarted");
      LorviWebPair();
      await removeFile("./session");
      if (!res.headersSent) {
        await res.send({ code: "Service Unavailable" });
      }
    }
  }
  return await LorviWebPair();
});

process.on("uncaughtException", function (err) {
  console.log("Caught exception: " + err);
  exec("pm2 restart lorvi-mini-bot");
});

module.exports = router;
