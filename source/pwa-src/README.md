# GUN RUN

**A cartoon arena shooter that runs in your browser: 3v3 battles, battle royale, a three-part story, an open wild world, and online play with friends.**

▶️ **Play now:** https://pipipotato339-jpg.github.io/gun-run/

GUN RUN works on phones and computers, installs to your home screen like an app, and plays offline (except online battles). The whole game is a single file of about 2 MB: every fighter, map and effect is drawn in code, with no image files.

---

## Features

- **New Year event (Dec 15 – Jan 14):** daily gifts, a Gift Hunt mini-game, the Ice King boss, a reward track and 16 winter skins
- **1001 fighters with hand-built 3D models** drawn by a small custom WebGL renderer, each holding the weapon it really attacks with
| | |
|---|---|
| **Fighters** | 1001 fighters, handmade and generated. Each has its own attack, super, gadget, star power and hypercharge |
| **Modes** | Gem Grab, Survival (solo and duo), Gun Ball, Bounty, Heist, Hot Zone, Knockout, Training Ground |
| **Online** | PLAY matches you with real players only; rooms with codes; lobby and room chat; real friends and clubs with club chat; leaderboard of real players; rejoin a battle after closing the game; connection indicator |
| **Bot Battle** | A separate practice mode: pick the mode, allies, enemies and difficulty (no rewards) |
| **Story** | Part 1 (Undertale-style battles); Part 2 "Souls in Flasks" (18 regions, races, mini-bosses, a final boss); Part 3 "The City" (survive as Richard: hunger, thirst, day and night, buildings you can walk inside) |
| **Wild World** | Endless islands, resources, crafting, 120 buildings, furniture, gardens, armour, cars, boats, a jetpack, and your own houses and castles with rooms |
| **Progression** | Fighter levels, Gun Pass, fighter mastery, Star Drops, title collection |
| **Emotes** | 28 hand-drawn animated emotes with an emote wheel in battle; new emotes in the shop |
| **Tutorial** | 7 guided steps for new players |
| **Map maker** | Maps up to 61×41, brush, fill, undo; share maps with other players |
| **Languages** | Ukrainian, English, Russian, Polish |
---

## Install on your phone

- **Android app (APK):** download [GUN-RUN.apk](https://pipipotato339-jpg.github.io/gun-run/GUN-RUN.apk), open it and allow installing from this source. The app always runs the newest version online and works offline too.

- **Android (Chrome):** open the game → **⋮** menu → **Install app**.
- **iPhone (Safari):** **Share** → **Add to Home Screen**.
- **Computer (Chrome / Edge):** click the install icon on the right of the address bar.

The game updates itself and keeps your progress.

## Controls

| Phone | Computer | Action |
|---|---|---|
| Left joystick | WASD | Move |
| Right button | Left mouse button | Attack |
| Super button | Right mouse button or E | Super |
| Gadget button | Q | Gadget |
| Hypercharge button | F | Hypercharge |

---

## Project structure

```
index.html            the built game (generated from source/)
sw.js                 service worker: offline play and auto-update
manifest.webmanifest  app settings
firebase-config.js    online settings (Firebase)
database.rules.json   Firebase database access rules
source/
  build.py            joins all source files into one index.html
  src/                game code: ~75 files, loaded in order
  i18n/               translations (en, ru, pl)
  tools/              helper scripts (translations, icons)
  test/               tests: sim.js runs thousands of bot battles
  pwa-src/            templates for sw.js, the manifest and this README
  android/            the Android app (a full-screen WebView) and its build script
```

### Build it yourself

You need Python 3 and Node.js.

```bash
cd source
python3 build.py        # creates pwa/index.html and pwa/sw.js
node test/sim.js        # check: should print "fails 0"
```

Then copy `pwa/index.html` and `pwa/sw.js` to the root of the repository.

### Online (Firebase)

Online play uses Firebase Realtime Database (project `gun-run-f0e03`). The access rules are in `database.rules.json`. To apply them, open **Firebase Console → Realtime Database → Rules**, paste the file contents and press **Publish**.

---

Created and developed by the owner of this repository, with code written together with [Claude](https://claude.ai).
