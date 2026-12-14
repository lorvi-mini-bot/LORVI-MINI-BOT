# LORVI MINI BOT — Setup (සිංහල)

## වෙනස් කළ දේ
- `pair.html` — Purple / lavender / white brand theme, LORVI MINI BOT නම, anime avatar, responsive mobile layout, pairing code copy button.
- `index.js` — නව නම සහිත server startup, assets serve කිරීම, error handling.
- `pair.js` — Robin branding, පැරණි support/group links සහ වෙනත් bot නාම ඉවත් කර LORVI MINI BOT message එක යෙදීම. Pairing flow එකේ මූලික ක්‍රියාවලිය තබා ඇත.
- `mega.js` — MEGA email/password source code එකේ hardcode නොකර environment variables වලින් ලබාගැනීම.
- `package.json` සහ `package-lock.json` — package නම `lorvi-mini-bot` කර scripts යාවත්කාලීන කිරීම.
- `assets/` — anime avatar සහ banner artwork.
- `.env.example`, `.gitignore` — private settings සඳහා sample file සහ secret/session files ignore කිරීම.

## Run කරන ආකාරය
1. Project folder එකේ terminal එකක් open කරන්න.
2. `npm install` run කරන්න.
3. Hosting dashboard එකේ `MEGA_EMAIL` සහ `MEGA_PASSWORD` private environment variables ලෙස set කරන්න. `.env.example` එකේ sample values පමණයි; සැබෑ password මෙහි ලියන්න එපා.
4. `npm start` run කරන්න. PM2 භාවිතා කරනවා නම් `npm run start:pm2`.
5. Browser එකෙන් server URL එක open කරන්න.

## වැදගත් ආරක්ෂක සටහන
WhatsApp pairing code සහ session ID account එකට ප්‍රවේශය ලබාදිය හැකි රහස් තොරතුරු. ඒවා කිසිවෙකුට යවන්න/පෙන්වන්න එපා. මේ project එකේ පැරණි සැලසුම අනුව session credential එක MEGA වෙත upload කර paired WhatsApp account එකට යවනු ලබයි. එම ක්‍රියාවලිය වෙනස් කර නැත. ඔබට එය අවශ්‍ය නැත්නම් deploy කිරීමට පෙර session storage/delivery design එක වෙනම ආරක්ෂිතව වෙනස් කළ යුතුය.

## Deploy කිරීමට පෙර
- ඔබේම WhatsApp account එකක් හෝ භාවිතයට අවසර ඇති account එකක් පමණක් pair කරන්න.
- MEGA credentials hosting secrets ලෙස පමණක් තබන්න.
- `.env`, `session/`, `node_modules/` සහ සැබෑ credentials ZIP/Repository එකකට එක් නොකරන්න.
- Hosting platform එකේ persistent storage සහ outbound connection අවශ්‍යතා පරීක්ෂා කරන්න.
