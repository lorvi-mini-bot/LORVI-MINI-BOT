// =========================================
// LORVI MINI BOT - WHATSAPP PAIRING SETTINGS
// =========================================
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

// භාවිතය අවසන් වූ session තාවකාලික ගොනුව මකා දැමීම.
function removeFile(FilePath) {
  if (!fs.existsSync(FilePath)) return false;
  fs.rmSync(FilePath, { recursive: true, force: true });
}

// Pairing page එකෙන් පරිශීලකයා ඇතුළත් කරන දුරකථන අංකය query එකෙන් ගනී.
// ස්ථිර phone number එකක් මෙහි hard-code කර නැත.
router.get("/", async (req, res) => {
  let num = req.query.number;
// WhatsApp pairing session එක ආරම්භ කරන ප්‍රධාන function එක.
  async function RobinPair() {
    const { state, saveCreds } = await useMultiFileAuthState(`./session`);
    try {
      let RobinPairWeb = makeWASocket({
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

      if (!RobinPairWeb.authState.creds.registered) {
        // Pairing code ඉල්ලීමට පෙර කෙටි ප්‍රමාදයක්.
        await delay(1500);
        // අංකයේ spaces සහ + වැනි non-digit අක්ෂර ඉවත් කරයි.
        num = num.replace(/[^0-9]/g, "");
        // WhatsApp වෙතින් pairing code එක ඉල්ලීම.
        const code = await RobinPairWeb.requestPairingCode(num);
        if (!res.headersSent) {
          await res.send({ code });
        }
      }

      RobinPairWeb.ev.on("creds.update", saveCreds);
      RobinPairWeb.ev.on("connection.update", async (s) => {
        const { connection, lastDisconnect } = s;
        if (connection === "open") {
          // WhatsApp සම්බන්ධතාවය සාර්ථක වූ පසු session එක MEGA වෙත upload කරයි.
          try {
            // Credentials ගොනුව සුරැකෙන තෙක් තත්පර 10ක් රැඳී සිටීම.
            await delay(10000);
            const sessionPrabath = fs.readFileSync("./session/creds.json");

            const auth_path = "./session/";
            const user_jid = jidNormalizedUser(RobinPairWeb.user.id);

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

            // Session credentials ගොනුව MEGA වෙත යැවීම. මෙය ගිණුමට ප්‍රවේශය ලබාදිය හැකි රහස් දත්තයකි.
            const mega_url = await upload(
              fs.createReadStream(auth_path + "creds.json"),
              `${randomMegaId()}.json`
            );

            // MEGA link එකෙන් session ID කොටස ලබාගැනීම. මෙය රහසිගතව තබාගන්න.
            const string_session = mega_url.replace(
              "https://mega.nz/file/",
              ""
            );

            // WhatsApp වෙත යවන පිළිගැනීමේ caption / පණිවිඩය මෙතැන වෙනස් කළ හැක.
            const sid = `*LORVI MINI BOT*\n\n👉 ${string_session} 👈\n\n*This is the your Session ID, copy this id and paste into config.js file*\n\n*You can ask any question using this link*\n\n*wa.me/message/WKGLBR2PCETWD1*\n\n*You can join my whatsapp group*\n\n*https://chat.whatsapp.com/GAOhr0qNK7KEvJwbenGivZ*`;
            // Session ID කිසිවෙකු සමඟ බෙදා නොගන්නා ලෙස අනතුරු ඇඟවීම.
            const mg = `🛑 *Do not share this code to anyone* 🛑`;
            // Bot avatar / පින්තූර URL එක සහ caption එක යැවීම.
            const dt = await RobinPairWeb.sendMessage(user_jid, {
              image: {
                url: "https://raw.githubusercontent.com/Dark-Robin/Bot-Helper/refs/heads/main/autoimage/Bot%20robin%20WP.jpg",
              },
              caption: sid,
            });
            // Session ID එක වෙනම text පණිවිඩයක් ලෙස යැවීම. රහසිගතව තබාගන්න.
            const msg = await RobinPairWeb.sendMessage(user_jid, {
              text: string_session,
            });
            // ආරක්ෂක අනතුරු ඇඟවීම යැවීම.
            const msg1 = await RobinPairWeb.sendMessage(user_jid, { text: mg });
          } catch (e) {
            exec("pm2 restart prabath");
          }

          // කෙටි ප්‍රමාදයකින් පසු local session folder එක ඉවත් කිරීම.
          await delay(100);
          return await removeFile("./session");
          process.exit(0);
        } else if (
          // Connection එක වසා ගියහොත් (401 නොවන අවස්ථාවක) නැවත සම්බන්ධ වීමට උත්සාහ කරයි.
          connection === "close" &&
          lastDisconnect &&
          lastDisconnect.error &&
          lastDisconnect.error.output.statusCode !== 401
        ) {
          await delay(10000);
          RobinPair();
        }
      });
    } catch (err) {
      exec("pm2 restart Robin-md");
      console.log("service restarted");
      RobinPair();
      await removeFile("./session");
      if (!res.headersSent) {
        await res.send({ code: "Service Unavailable" });
      }
    }
  }
  return await RobinPair();
});

// නොඅල්ලාගත් error එකක් ඇති වුවහොත් log කර PM2 process එක restart කරයි.
process.on("uncaughtException", function (err) {
  console.log("Caught exception: " + err);
  exec("pm2 restart Robin");
});

module.exports = router;
